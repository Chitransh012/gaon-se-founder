// Student join, sign-in, PIN reset and account deletion. This is the ONLY code that uses service_role (the
// server's admin power, which skips row-level security), so each function checks everything
// itself and trusts nothing it is given.
//
// The admin clients are passed in (lib/backend/service-role.ts makes them), so the tests in
// lib/students/accounts.preview.ts run exactly this code.
import { randomBytes, randomInt } from "node:crypto";
import type { ServerAdmin } from "@aws-amplifygen3/auth-js/server";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { failsTextChecks } from "@/lib/safety";
import { hashPin, pinMatches } from "./pin";
import { cleanNickname, cleanRoomCode, isAvatar, isPin, nicknameIdeas, PIN_LENGTH } from "./rules";

export interface ServiceRole {
  admin: ServerAdmin;
  /** Database client that runs as service_role. */
  db: ReturnType<typeof createClient>;
  /** The backend's address and public key, for the ordinary sign-in call. */
  url: string;
  key: string;
}

/** What the browser gets to keep: a session token, never a password. */
export interface StudentSessionToken {
  value: string;
  maxAge: number;
}

const STUDENT_EMAIL_DOMAIN = "students.gaonsefounder.invalid";
/** 256 random bits. Used once to open a session, then forgotten. */
const oneTimePassword = () => randomBytes(32).toString("base64url");

function fail(what: string, error: { code?: string; message?: string } | null): never {
  throw new Error(`${what}: ${error?.code ?? ""} ${error?.message ?? "no data"}`);
}

/** The backend was still too busy when this request ran out of time. */
class BusyError extends Error {}
/** Longest one join or sign-in may wait in total. Amplify cuts a request off at 60 seconds. */
const BUSY_LIMIT_MS = 40_000;

/**
 * The backend works on only about 3 passwords at the same moment and answers 429 to the rest,
 * so when a whole class joins together most must wait for their turn. This tries again after
 * the wait the backend asks for, plus a random extra so they don't all come back together.
 */
async function waitForTurn<T>(giveUpAt: number, call: () => Promise<T>, busy: (result: T) => boolean): Promise<T> {
  for (;;) {
    const result = await call();
    if (!busy(result)) return result;
    const wait = 2000 + Math.random() * 4000;
    if (Date.now() + wait > giveUpAt) throw new BusyError("the backend is busy with other sign-ins");
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}
const adminBusy = (r: { error: { status?: number } | null }) => r.error?.status === 429;

/** The ordinary public sign-in, done by our server. Null if the password was refused. */
async function openSession(sr: ServiceRole, email: string, password: string, giveUpAt: number): Promise<StudentSessionToken | null> {
  const answer = await waitForTurn(giveUpAt, () => fetch(`${sr.url}/auth/sign-in/email`, {
    method: "POST",
    headers: { apikey: sr.key, "content-type": "application/json", origin: new URL(sr.url).origin },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  }), (r) => r.status === 429);
  if (answer.status === 401) return null;
  if (!answer.ok) throw new Error(`student sign-in failed: HTTP ${answer.status}`);
  for (const line of answer.headers.getSetCookie()) {
    const [pair, ...attributes] = line.split(";");
    const at = pair.indexOf("=");
    const value = pair.slice(at + 1);
    // The answer also clears old cookies: skip those, they have no value.
    if (!pair.slice(0, at).trim().endsWith("amplifygen3.session_token") || !value) continue;
    const maxAge = attributes.find((a) => a.trim().toLowerCase().startsWith("max-age="))?.split("=")[1];
    return { value: decodeURIComponent(value), maxAge: Number(maxAge) || 60 * 60 * 24 * 7 };
  }
  throw new Error("student sign-in failed: no session cookie");
}

async function findRoom(sr: ServiceRole, code: string) {
  const { data, error } = await sr.db.from("rooms").select("id, name, status, is_demo, is_sample").eq("code", code).maybeSingle();
  if (error) fail("room lookup", error);
  // Demo and sample rooms are open to everyone, so a real student must never be put in one.
  return data && !data.is_demo && !data.is_sample ? (data as { id: string; name: string; status: "open" | "paused" }) : null;
}

/** Step 1 of the form: only the room's name and whether it is open. Null: no such room. */
export async function checkRoom(sr: ServiceRole, codeInput: unknown): Promise<{ name: string; open: boolean } | null> {
  const code = cleanRoomCode(codeInput);
  const room = code && (await findRoom(sr, code));
  return room ? { name: room.name, open: room.status === "open" } : null;
}

export type JoinResult =
  | { ok: true; session: StudentSessionToken }
  | { ok: false; reason: "wrongCode" | "paused" | "badNickname" | "badInput" }
  /** Too many sign-ins at once. `joined`: the student was added and only has to sign in. */
  | { ok: false; reason: "busy"; joined: boolean }
  | { ok: false; reason: "taken"; idea: string | null };

export async function joinRoom(
  sr: ServiceRole,
  input: { code: unknown; nickname: unknown; avatar: unknown; pin: unknown },
): Promise<JoinResult> {
  const code = cleanRoomCode(input.code);
  const nickname = cleanNickname(input.nickname);
  if (!code) return { ok: false, reason: "wrongCode" };
  if (!nickname || failsTextChecks(nickname)) return { ok: false, reason: "badNickname" };
  if (!isAvatar(input.avatar) || !isPin(input.pin)) return { ok: false, reason: "badInput" };

  const room = await findRoom(sr, code);
  if (!room) return { ok: false, reason: "wrongCode" };
  if (room.status !== "open") return { ok: false, reason: "paused" };

  const taken = async (): Promise<JoinResult> => ({ ok: false, reason: "taken", idea: await freeNickname(sr, room.id, nickname) });
  if ((await usedNicknames(sr, room.id, [nickname])).size > 0) return taken();

  const email = `s-${randomBytes(16).toString("hex")}@${STUDENT_EMAIL_DOMAIN}`;
  const password = oneTimePassword();
  const giveUpAt = Date.now() + BUSY_LIMIT_MS;
  const pin_hash = await hashPin(input.pin);
  let created: Awaited<ReturnType<ServerAdmin["createUser"]>>;
  try {
    // emailVerified is always false: only a verified account can become a teacher.
    created = await waitForTurn(giveUpAt, () => sr.admin.createUser({ email, password, name: "Student", data: { emailVerified: false } }), adminBusy);
  } catch (e) {
    if (e instanceof BusyError) return { ok: false, reason: "busy", joined: false };
    throw e;
  }
  const userId = created.data?.user?.id;
  if (created.error || !userId) fail("create student user", created.error);

  try {
    const { error } = await sr.db.from("students").insert({ user_id: userId, room_id: room.id, nickname, avatar: input.avatar, pin_hash });
    if (error) {
      // Two students sent the same nickname at the same moment: the database let one in.
      if ((await usedNicknames(sr, room.id, [nickname])).size > 0) {
        await removeUser(sr, userId);
        return taken();
      }
      fail("create student", error);
    }
  } catch (e) {
    await removeUser(sr, userId); // don't leave an account without a student row
    throw e;
  }

  try {
    const session = await openSession(sr, email, password, giveUpAt);
    if (!session) throw new Error("the new student could not sign in");
    return { ok: true, session };
  } catch (e) {
    if (e instanceof BusyError) return { ok: false, reason: "busy", joined: true };
    throw e;
  }
}

async function removeUser(sr: ServiceRole, userId: string) {
  const { error } = await sr.admin.deleteUser({ userId });
  if (error) console.error("could not remove unused student account", userId, error.code);
}

/** Same rule as private.nickname_key() in the database, which has the final say. */
const nicknameKey = (n: string) => n.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

async function usedNicknames(sr: ServiceRole, roomId: string, nicknames: string[]): Promise<Set<string>> {
  const { data, error } = await sr.db.from("students").select("nickname_key").eq("room_id", roomId).in("nickname_key", nicknames.map(nicknameKey));
  if (error) fail("nickname check", error);
  return new Set((data as { nickname_key: string }[]).map((r) => r.nickname_key));
}

async function freeNickname(sr: ServiceRole, roomId: string, nickname: string): Promise<string | null> {
  const ideas = nicknameIdeas(nickname);
  const used = await usedNicknames(sr, roomId, ideas);
  return ideas.find((i) => !used.has(nicknameKey(i))) ?? null;
}

export type SignInResult =
  | { ok: true; session: StudentSessionToken }
  /** Wrong code, nickname or PIN: deliberately the same answer for all three. */
  | { ok: false; reason: "noMatch" }
  | { ok: false; reason: "locked"; waitSeconds: number }
  /** The PIN was right, but too many students are signing in at once. */
  | { ok: false; reason: "busy" };

/** Works in a paused room too, so students can still read their notebook. */
export async function signInStudent(
  sr: ServiceRole,
  input: { code: unknown; nickname: unknown; pin: unknown },
): Promise<SignInResult> {
  const code = cleanRoomCode(input.code);
  const nickname = cleanNickname(input.nickname);
  if (!code || !nickname || !isPin(input.pin)) return { ok: false, reason: "noMatch" };

  // The database counts this try BEFORE we look at the PIN.
  const { data, error } = await sr.db.rpc("student_login_begin", { p_code: code, p_nickname: nickname });
  if (error) fail("count sign-in try", error);
  const attempt = (data as { allowed: boolean; wait_seconds: number; student_id: string | null; user_id: string | null; pin_hash: string | null }[])[0];
  if (attempt && !attempt.allowed) return { ok: false, reason: "locked", waitSeconds: attempt.wait_seconds };

  const right = await pinMatches(input.pin, attempt?.pin_hash ?? null);
  if (!right || !attempt?.student_id || !attempt.user_id) {
    return attempt?.wait_seconds
      ? { ok: false, reason: "locked", waitSeconds: attempt.wait_seconds }
      : { ok: false, reason: "noMatch" };
  }

  const cleared = await sr.db.rpc("student_login_clear", { p_student_id: attempt.student_id });
  if (cleared.error) fail("clear sign-in tries", cleared.error);
  const found = await sr.admin.getUser({ id: attempt.user_id });
  const email = found.data?.user?.email;
  if (!email) fail("find student user", found.error);

  // New random password -> sign in with it -> forget it. Another phone signing in as the same
  // student at the same moment can replace it in between: then try again.
  const userId = attempt.user_id;
  const giveUpAt = Date.now() + BUSY_LIMIT_MS;
  try {
    for (let i = 0; i < 3; i++) {
      const password = oneTimePassword();
      const set = await waitForTurn(giveUpAt, () => sr.admin.setUserPassword({ userId, newPassword: password }), adminBusy);
      if (set.error) fail("set one-time password", set.error);
      const session = await openSession(sr, email, password, giveUpAt);
      if (session) return { ok: true, session };
    }
  } catch (e) {
    if (e instanceof BusyError) return { ok: false, reason: "busy" };
    throw e;
  }
  throw new Error("student sign-in kept colliding with another one");
}

/**
 * A teacher resets a forgotten PIN. `teacherUserId` must come from the teacher's own session,
 * never from the request body. Returns the new PIN to show her once, or null if the student
 * isn't in one of her rooms. Only the PIN changes: the student's row, answers and points stay.
 */
export async function resetStudentPin(sr: ServiceRole, teacherUserId: string, studentId: string): Promise<string | null> {
  const { data, error } = await sr.db.from("students").select("id, user_id, rooms!inner(teacher_id)").eq("id", studentId).eq("rooms.teacher_id", teacherUserId).eq("rooms.is_sample", false).maybeSingle();
  if (error) fail("find student", error);
  if (!data?.user_id) return null;

  const pin = Array.from({ length: PIN_LENGTH }, () => randomInt(1, 10)).join("");
  const saved = await sr.db.from("students").update({ pin_hash: await hashPin(pin) }).eq("id", studentId).select("id");
  if (saved.error || saved.data?.length !== 1) fail("save new PIN", saved.error);
  const cleared = await sr.db.rpc("student_login_clear", { p_student_id: studentId });
  if (cleared.error) fail("clear sign-in tries", cleared.error);
  // Whoever knew the old PIN is signed out everywhere.
  const revoked = await sr.admin.revokeUserSessions({ userId: data.user_id });
  if (revoked.error) fail("end old sessions", revoked.error);
  return pin;
}

/**
 * Deletes the hidden sign-in accounts of one student, or of everyone in a room, before the teacher
 * removes them. `teacherUserId` must come from the teacher's own session. Only students in rooms
 * she owns are ever found, so for anyone else this does nothing. Returns how many were deleted.
 *
 * The database deletes a student's row and all their work along with their sign-in account.
 * Accounts go first: if something fails halfway, the students still there stay on her list and she
 * can simply try again. The other way round, a failure would leave accounts nobody can find.
 */
export async function deleteStudentLogins(sr: ServiceRole, teacherUserId: string, which: { studentId: string } | { roomId: string }): Promise<number> {
  const giveUpAt = Date.now() + BUSY_LIMIT_MS;
  let deleted = 0;
  // Looks again after each group: that also catches a student who joins in the meantime.
  for (;;) {
    const mine = sr.db.from("students").select("user_id, rooms!inner(teacher_id)").eq("rooms.teacher_id", teacherUserId).not("user_id", "is", null);
    const { data, error } = await ("studentId" in which ? mine.eq("id", which.studentId) : mine.eq("room_id", which.roomId)).limit(10);
    if (error) fail("find student accounts", error);
    const userIds = (data as unknown as { user_id: string }[]).map((s) => s.user_id);
    if (userIds.length === 0) return deleted;
    const results = await Promise.all(userIds.map((userId) => waitForTurn(giveUpAt, () => sr.admin.deleteUser({ userId }), adminBusy)));
    const ok = results.filter((r) => !r.error).length;
    if (ok === 0) fail("delete student accounts", results[0].error);
    deleted += ok;
  }
}
