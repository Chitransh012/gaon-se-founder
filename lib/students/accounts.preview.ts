// Student join, sign-in, PIN reset and account deletion, tested against the PREVIEW backend with the app's real code.
//
//   npm run check:students
//
// Makes throwaway teachers and rooms, and deletes them all at the end (students too).
// Needs: AWS credentials for profile gsf (aws login --profile gsf). Never touches production.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin, createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkRoom, deleteStudentLogins, joinRoom, resetStudentPin, signInStudent, type ServiceRole, type StudentSessionToken } from "./accounts";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";

let sr: ServiceRole;
const teachers: { id: string; db: ReturnType<typeof createClient> }[] = [];
const run = randomBytes(3).toString("hex");

const PIN = "1234";
const WRONG = "9999";

function newCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const s = Array.from(randomBytes(6), (b) => abc[b % abc.length]).join("");
  return `${s.slice(0, 3)}-${s.slice(3)}`;
}

async function newTeacher(name: string) {
  const email = `gsf-students-${name}-${run}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await sr.admin.createUser({ email, password, name, data: { emailVerified: true } });
  if (error || !data.user) throw new Error(`create teacher: ${error?.code}`);
  const db = createClient(sr.url, sr.key);
  teachers.push({ id: data.user.id, db });
  const signedIn = await db.auth.signIn.email({ email, password });
  if (signedIn.error) throw new Error(`teacher sign-in: ${signedIn.error.code}`);
  const profile = await db.from("teacher_profiles").insert({ display_name: name }).select("id");
  if (profile.error) throw new Error(`teacher profile: ${profile.error.code} ${profile.error.message}`);
  return teachers[teachers.length - 1];
}

/** A room made by the teacher, through row-level security, like the app will. */
async function newRoom(teacher = teachers[0], name = "Test Class") {
  const code = newCode();
  const { data, error } = await teacher.db.from("rooms").insert({ name, code }).select("id").single();
  if (error) throw new Error(`create room: ${error.code}`);
  return { id: data.id as string, code };
}

/** The student's own session, as the app reads it from the cookie. */
async function sessionOf(token: StudentSessionToken) {
  const auth = createServerAuth({ baseUrl: `${sr.url}/auth`, publishableKey: sr.key, cookies: { "__Host-amplifygen3.session_token": token.value } });
  return (await auth.getSession()).data.session;
}

async function join(code: string, nickname: string, pin = PIN) {
  const result = await joinRoom(sr, { code, nickname, avatar: "bird", pin });
  if (!result.ok) throw new Error(`join: ${result.reason}`);
  const session = await sessionOf(result.session);
  if (!session) throw new Error("no session after joining");
  return { token: result.session, session, db: createClient(sr.url, sr.key, { webTokenProvider: () => session.access_token }) };
}

const studentsIn = async (roomId: string) => (await sr.db.from("students").select("id, nickname, user_id").eq("room_id", roomId)).data ?? [];

beforeAll(async () => {
  const info = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" }));
  const awsCredentialsProvider = fromIni({ profile: "gsf" });
  sr = {
    admin: createServerAdmin({ baseUrl: `${info.BackendUrl}/auth`, awsCredentialsProvider }),
    db: createClient(info.BackendUrl, { awsCredentialsProvider }),
    url: info.BackendUrl,
    key: info.PublishableKey,
  };
  await Promise.all([newTeacher("a"), newTeacher("b")]);
});

afterAll(async () => {
  // Student sign-in users first (deleting a room doesn't remove them), then the teachers.
  const rooms = (await sr.db.from("rooms").select("id").in("teacher_id", teachers.map((t) => t.id))).data ?? [];
  const students = rooms.length ? ((await sr.db.from("students").select("user_id").in("room_id", rooms.map((r) => r.id))).data ?? []) : [];
  const ids = [...students.map((s) => s.user_id).filter(Boolean), ...teachers.map((t) => t.id)];
  const errors = (await Promise.all(ids.map((userId) => sr.admin.deleteUser({ userId })))).filter((r) => r.error);
  expect(errors).toEqual([]);
});

describe.concurrent("room code", () => {
  it("a wrong code finds nothing", async () => {
    expect(await checkRoom(sr, "ZZZ-000")).toBeNull();
    expect(await joinRoom(sr, { code: "ZZZ000", nickname: "Arjun", avatar: "bird", pin: PIN })).toEqual({ ok: false, reason: "wrongCode" });
  });

  it("a right code gives only the room's name and whether it is open", async () => {
    const room = await newRoom(teachers[0], "Class 8-B");
    expect(await checkRoom(sr, room.code.toLowerCase().replace("-", ""))).toEqual({ name: "Class 8-B", open: true });
  });

  it("a demo room, which everyone can read, can't be joined", async () => {
    const room = await newRoom();
    await sr.db.from("rooms").update({ is_demo: true }).eq("id", room.id);
    expect(await checkRoom(sr, room.code)).toBeNull();
    expect(await joinRoom(sr, { code: room.code, nickname: "Arjun", avatar: "bird", pin: PIN })).toMatchObject({ reason: "wrongCode" });
  });
});

describe.concurrent("joining", () => {
  it("signs the student in, unverified, seeing only themselves and their room's name", async () => {
    const room = await newRoom();
    const arjun = await join(room.code, "Arjun");
    await join(room.code, "Neha");
    expect(arjun.session.user.emailVerified).toBe(false);
    expect((await arjun.db.from("students").select("nickname, avatar")).data).toEqual([{ nickname: "Arjun", avatar: "bird" }]);
    expect((await arjun.db.rpc("my_room")).data).toEqual([{ name: "Test Class", status: "open", code: room.code }]);
  });

  it("a taken nickname is refused, whatever the capitals, with a free idea", async () => {
    const room = await newRoom();
    await join(room.code, "Arjun");
    await join(room.code, "Arjun A");
    expect(await joinRoom(sr, { code: room.code, nickname: " arjun ", avatar: "cat", pin: WRONG })).toEqual({ ok: false, reason: "taken", idea: "arjun B" });
    expect(await studentsIn(room.id)).toHaveLength(2);
  });

  it("the same nickname sent twice at once: exactly one gets in, and no spare account is left", async () => {
    const room = await newRoom();
    const nickname = `Twin ${run}`;
    const results = await Promise.all([1, 2].map(() => joinRoom(sr, { code: room.code, nickname, avatar: "dog", pin: PIN })));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.find((r) => !r.ok)).toMatchObject({ reason: "taken" });
    expect(await studentsIn(room.id)).toHaveLength(1);
  });

  it("bad values are refused by the server too", async () => {
    const room = await newRoom();
    const good = { code: room.code, nickname: "Arjun", avatar: "bird", pin: PIN };
    for (const nickname of ["9876543210", "chutiya", ""]) expect(await joinRoom(sr, { ...good, nickname })).toMatchObject({ reason: "badNickname" });
    for (const bad of [{ pin: "12" }, { pin: "0000" }, { avatar: "dragon" }]) expect(await joinRoom(sr, { ...good, ...bad })).toMatchObject({ reason: "badInput" });
    expect(await studentsIn(room.id)).toHaveLength(0);
  });
});

describe.concurrent("signing in again", () => {
  it("works on a second phone, and the first phone stays signed in", async () => {
    const room = await newRoom();
    const first = await join(room.code, "Neha");
    const again = await signInStudent(sr, { code: room.code, nickname: "NEHA", pin: PIN });
    if (!again.ok) throw new Error(again.reason);
    expect((await sessionOf(again.session))?.user.id).toBe(first.session.user.id);
    expect((await sessionOf(first.token))?.user.id).toBe(first.session.user.id);
  });

  it("a wrong code, nickname or PIN gets the same answer", async () => {
    const room = await newRoom();
    await join(room.code, "Neha");
    const same = { ok: false, reason: "noMatch" };
    expect(await signInStudent(sr, { code: "ZZZ-000", nickname: "Neha", pin: PIN })).toEqual(same);
    expect(await signInStudent(sr, { code: room.code, nickname: "Nobody", pin: PIN })).toEqual(same);
    expect(await signInStudent(sr, { code: room.code, nickname: "Neha", pin: WRONG })).toEqual(same);
  });

  it("wrong PINs lock the nickname: 15 minutes, then 1 hour, then 24 hours; the right PIN then clears it", async () => {
    const room = await newRoom();
    await join(room.code, "Neha");
    const attempts = () => sr.db.from("student_login_attempts").select("tries, locked_until").eq("room_id", room.id);
    const tryPin = (pin: string) => signInStudent(sr, { code: room.code, nickname: "Neha", pin });
    for (const seconds of [15 * 60, 60 * 60, 24 * 60 * 60, 24 * 60 * 60]) {
      for (let i = 1; i <= 4; i++) expect(await tryPin(WRONG)).toMatchObject({ reason: "noMatch" });
      const fifth = await tryPin(WRONG);
      if (fifth.ok || fifth.reason !== "locked") throw new Error("the 5th wrong PIN did not lock");
      expect(Math.abs(fifth.waitSeconds - seconds)).toBeLessThan(30);
      // While locked, even the right PIN is refused, and the try isn't counted.
      const before = (await attempts()).data?.[0].tries;
      expect(await tryPin(PIN)).toMatchObject({ reason: "locked" });
      expect((await attempts()).data?.[0].tries).toBe(before);
      // Instead of waiting: move the end of the lock into the past.
      await sr.db.from("student_login_attempts").update({ locked_until: new Date(Date.now() - 1000).toISOString() }).eq("room_id", room.id);
    }
    expect(await tryPin(PIN)).toMatchObject({ ok: true });
    expect((await attempts()).data).toEqual([]);
  });

  it("20 guesses sent at the same moment: only 5 are checked", async () => {
    const room = await newRoom();
    await join(room.code, "Neha");
    await Promise.all(Array.from({ length: 20 }, () => signInStudent(sr, { code: room.code, nickname: "Neha", pin: WRONG })));
    expect((await sr.db.from("student_login_attempts").select("tries").eq("room_id", room.id)).data).toEqual([{ tries: 5 }]);
  });

  it("a made-up nickname locks the same way, so a lock doesn't reveal who is real", async () => {
    const room = await newRoom();
    const tries = [];
    for (let i = 0; i < 5; i++) tries.push(await signInStudent(sr, { code: room.code, nickname: "Nobody", pin: WRONG }));
    expect(tries.map((r) => (r.ok ? "ok" : r.reason))).toEqual(["noMatch", "noMatch", "noMatch", "noMatch", "locked"]);
  });
});

describe.concurrent("paused room", () => {
  it("no one new can join, but a student can sign in and is told the room is paused", async () => {
    const room = await newRoom();
    await join(room.code, "Neha");
    await teachers[0].db.from("rooms").update({ status: "paused" }).eq("id", room.id);
    expect(await checkRoom(sr, room.code)).toEqual({ name: "Test Class", open: false });
    expect(await joinRoom(sr, { code: room.code, nickname: "Arjun", avatar: "bird", pin: PIN })).toEqual({ ok: false, reason: "paused" });
    const back = await signInStudent(sr, { code: room.code, nickname: "Neha", pin: PIN });
    if (!back.ok) throw new Error(back.reason);
    const session = await sessionOf(back.session);
    const db = createClient(sr.url, sr.key, { webTokenProvider: () => session!.access_token });
    expect((await db.rpc("my_room")).data).toEqual([{ name: "Test Class", status: "paused", code: room.code }]);
  });
});

describe.concurrent("teacher's PIN reset", () => {
  it("gives a new PIN, clears the lock, signs out old phones and keeps the student's work", async () => {
    const room = await newRoom();
    const neha = await join(room.code, "Neha");
    const [{ id }] = await studentsIn(room.id);
    await neha.db.from("progress").insert({ student_id: id, chapter: 1, founder_points: 50 });
    for (let i = 0; i < 5; i++) await signInStudent(sr, { code: room.code, nickname: "Neha", pin: WRONG });

    expect(await resetStudentPin(sr, teachers[1].id, id), "another teacher").toBeNull();
    expect(await resetStudentPin(sr, neha.session.user.id, id), "the student").toBeNull();
    const pin = await resetStudentPin(sr, teachers[0].id, id);
    expect(pin).toMatch(/^[1-9]{4}$/);
    expect(await sessionOf(neha.token)).toBeNull();

    const back = await signInStudent(sr, { code: room.code, nickname: "Neha", pin: pin! });
    if (!back.ok) throw new Error(back.reason);
    const session = await sessionOf(back.session);
    expect(session?.user.id).toBe(neha.session.user.id);
    const db = createClient(sr.url, sr.key, { webTokenProvider: () => session!.access_token });
    expect((await db.from("progress").select("founder_points")).data).toEqual([{ founder_points: 50 }]);
  });
});

describe.concurrent("deleting the hidden sign-in accounts", () => {
  const loginExists = async (userId: string) => Boolean((await sr.admin.getUser({ id: userId })).data?.user);

  it("Remove student: only the room's own teacher; the account, session, row and work all go", async () => {
    const room = await newRoom();
    const neha = await join(room.code, "Neha");
    const arjun = await join(room.code, "Arjun");
    const [nehaUser, arjunUser] = [neha.session.user.id, arjun.session.user.id];
    const studentId = (await studentsIn(room.id)).find((s) => s.nickname === "Neha")!.id;
    await neha.db.from("progress").insert({ student_id: studentId, chapter: 1 });

    expect(await deleteStudentLogins(sr, teachers[1].id, { studentId }), "another teacher").toBe(0);
    expect(await deleteStudentLogins(sr, nehaUser, { studentId }), "the student").toBe(0);
    expect(await loginExists(nehaUser)).toBe(true);

    expect(await deleteStudentLogins(sr, teachers[0].id, { studentId })).toBe(1);
    expect(await loginExists(nehaUser)).toBe(false);
    expect(await sessionOf(neha.token)).toBeNull();
    expect((await sr.db.from("progress").select("id").eq("student_id", studentId)).data).toEqual([]);
    expect((await studentsIn(room.id)).map((s) => s.nickname)).toEqual(["Arjun"]);
    expect(await loginExists(arjunUser), "classmate").toBe(true);
  });

  it("Delete room: only that room's accounts, and only for its own teacher", async () => {
    const [room, next] = [await newRoom(), await newRoom()];
    const inRoom = [await join(room.code, "Neha"), await join(room.code, "Arjun")].map((s) => s.session.user.id);
    const elsewhere = (await join(next.code, "Pinky")).session.user.id;

    expect(await deleteStudentLogins(sr, teachers[1].id, { roomId: room.id }), "another teacher").toBe(0);
    expect(await Promise.all(inRoom.map(loginExists))).toEqual([true, true]);

    expect(await deleteStudentLogins(sr, teachers[0].id, { roomId: room.id })).toBe(2);
    expect(await Promise.all(inRoom.map(loginExists))).toEqual([false, false]);
    expect(await loginExists(elsewhere), "her other room").toBe(true);
  });
});

describe.concurrent("a student can't become a teacher", () => {
  it("creating a teacher profile fails, even if their email were marked verified", async () => {
    const room = await newRoom();
    const s = await join(room.code, "Neha");
    expect((await s.db.from("teacher_profiles").insert({ display_name: "Hack" }).select("id")).error).not.toBeNull();

    // Skip the "verified email" rule on purpose, to test the new trigger alone.
    const userId = s.session.user.id;
    await sr.admin.updateUser({ userId, data: { emailVerified: true } });
    const verified = await signInStudent(sr, { code: room.code, nickname: "Neha", pin: PIN });
    if (!verified.ok) throw new Error(verified.reason);
    const session = await sessionOf(verified.session);
    expect(session?.user.emailVerified).toBe(true);
    const db = createClient(sr.url, sr.key, { webTokenProvider: () => session!.access_token });
    expect((await db.from("teacher_profiles").insert({ display_name: "Hack" }).select("id")).error?.code).toBe("42501");
    // Even service_role, which skips row-level security, is refused.
    expect((await sr.db.from("teacher_profiles").insert({ user_id: userId, display_name: "Hack" }).select("id")).error?.code).toBe("42501");
  });

  it("the hidden email alone is enough to be refused", async () => {
    const { data } = await sr.admin.createUser({ email: `s-test-${run}@students.gaonsefounder.invalid`, password: randomBytes(18).toString("base64url"), name: "Student", data: { emailVerified: true } });
    const userId = data.user!.id;
    const { error } = await sr.db.from("teacher_profiles").insert({ user_id: userId, display_name: "Hack" }).select("id");
    await sr.admin.deleteUser({ userId });
    expect(error?.code).toBe("42501");
  });
});

describe.concurrent("the server-only parts are closed to everyone else", () => {
  it("students and visitors can't call the sign-in functions or read the counters", async () => {
    const room = await newRoom();
    const s = await join(room.code, "Neha");
    const visitor = createClient(sr.url, sr.key);
    for (const db of [s.db, visitor, teachers[0].db]) {
      expect((await db.rpc("student_login_begin", { p_code: room.code, p_nickname: "Neha" })).error).not.toBeNull();
      expect((await db.rpc("student_login_clear", { p_student_id: room.id })).error).not.toBeNull();
      expect((await db.from("student_login_attempts").select("tries")).error).not.toBeNull();
    }
    expect((await visitor.rpc("my_room")).error).not.toBeNull();
  });
});

// Runs after the others: it keeps the backend's password checks busy on purpose.
describe("a whole class at once", () => {
  it("30 students press Join together: all get in; deleting the room removes all 30 accounts", async () => {
    const room = await newRoom();
    const started = Date.now();
    const seconds: number[] = [];
    const results = await Promise.all(
      Array.from({ length: 30 }, async (_, i) => {
        const r = await joinRoom(sr, { code: room.code, nickname: `Student ${i + 1}`, avatar: "fish", pin: PIN });
        seconds.push(Math.round((Date.now() - started) / 1000));
        return r.ok ? "in" : r.reason;
      }),
    );
    console.log("seconds each student waited:", seconds.join(" "));
    expect(results).toEqual(Array(30).fill("in"));

    const start = Date.now();
    expect(await deleteStudentLogins(sr, teachers[0].id, { roomId: room.id })).toBe(30);
    console.log("seconds to delete 30 accounts:", (Date.now() - start) / 1000);
    expect(await studentsIn(room.id)).toEqual([]);
  });
});
