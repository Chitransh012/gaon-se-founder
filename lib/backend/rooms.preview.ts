// A teacher's rooms, tested against the PREVIEW backend with the app's real code
// (npm run check:rooms). Two throwaway teachers, deleted at the end with their rooms.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin, createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, expect, it } from "vitest";
import { joinRoom } from "@/lib/students/accounts";
import { createRoom, deleteRoom, listRooms, loadRoom, loadWork, newRoomCode, removeStudent, setClassSize, setRoomStatus } from "./rooms";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";

type Db = ReturnType<typeof createClient>;
let admin: ReturnType<typeof createServerAdmin>;
let setup: Db; // service_role: only to add test students, never used by the rooms code
let a: Db;
let b: Db;
let url: string;
let key: string;
const userIds: string[] = [];

beforeAll(async () => {
  const info = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" }));
  url = info.BackendUrl;
  key = info.PublishableKey;
  const awsCredentialsProvider = fromIni({ profile: "gsf" });
  admin = createServerAdmin({ baseUrl: `${info.BackendUrl}/auth`, awsCredentialsProvider });
  setup = createClient(info.BackendUrl, { awsCredentialsProvider });
  const teacher = async (name: string, profile: boolean) => {
    const email = `gsf-rooms-${name}-${randomBytes(3).toString("hex")}@example.com`;
    const password = randomBytes(18).toString("base64url");
    const { data, error } = await admin.createUser({ email, password, name, data: { emailVerified: true } });
    if (error || !data.user) throw new Error(`create teacher: ${error?.code}`);
    userIds.push(data.user.id);
    const db = createClient(info.BackendUrl, info.PublishableKey);
    const signedIn = await db.auth.signIn.email({ email, password });
    if (signedIn.error) throw new Error(`sign-in: ${signedIn.error.code}`);
    if (profile) {
      const { error } = await db.from("teacher_profiles").insert({ display_name: name }).select("id");
      if (error) throw new Error(`profile: ${error.code}`);
    }
    return db;
  };
  a = await teacher("a", true);
  b = await teacher("b", false);
});

afterAll(async () => {
  for (const userId of userIds) expect((await admin.deleteUser({ userId })).error).toBeNull();
});

it("a new teacher has no rooms; a created room is open, listed with its student count, and hers only", async () => {
  expect(await listRooms(a)).toEqual([]);
  const first = await createRoom(a, "Class 6-B, Govt School Tonk");
  const second = await createRoom(a, "Class 7-A");
  expect(first).toMatchObject({ name: "Class 6-B, Govt School Tonk", status: "open" });

  const student = (nickname: string) => ({ room_id: first.id, nickname, pin_hash: "x".repeat(40) });
  const added = await setup.from("students").insert([student("Arjun"), student("Neha")]).select("id");
  expect(added.error).toBeNull();

  expect(await listRooms(a)).toEqual([{ ...second, students: 0, locked: false }, { ...first, students: 2, locked: false }]);
  expect(await listRooms(b)).toEqual([]);
});

it("a code that is already used is replaced by another one", async () => {
  const { code } = await createRoom(a, "First");
  const free = newRoomCode();
  const codes = [code, code, free];
  expect((await createRoom(a, "Second", () => codes.shift()!)).code).toBe(free);
});

it("someone without a teacher profile can't create a room", async () => {
  await expect(createRoom(b, "Not allowed")).rejects.toThrow("Could not create the room");
});

/** Joins with the app's real code; returns a database client that runs as that student. */
async function join(code: string, nickname: string): Promise<Db> {
  const result = await joinRoom({ admin, db: setup, url, key }, { code, nickname, avatar: "bird", pin: "1234" });
  if (!result.ok) throw new Error(`join: ${result.reason}`);
  const auth = createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: { "__Host-amplifygen3.session_token": result.session.value } });
  const session = (await auth.getSession()).data.session;
  if (!session) throw new Error("no session after joining");
  userIds.push(session.user.id);
  return createClient(url, key, { webTokenProvider: () => session.access_token });
}

it("the dashboard shows real progress; only the owner can see, pause, remove or delete", async () => {
  const { id, code } = await createRoom(a, "Dashboard");
  expect(await loadRoom(a, id)).toMatchObject({ name: "Dashboard", code, status: "open", classSize: null, students: [], averageCompleted: 0, joinedToday: 0, ideas: { total: 0, today: 0 } });

  const neha = await join(code, "Neha");
  const arjun = await join(code, "Arjun");
  const idOf = async (db: Db) => (await db.from("students").select("id").single()).data!.id as string;
  const [nehaId, arjunId] = [await idOf(neha), await idOf(arjun)];
  const done = new Date().toISOString();
  const saved = await neha.from("progress").insert([
    { student_id: nehaId, chapter: 1, completed_at: done, founder_points: 30 },
    { student_id: nehaId, chapter: 2, completed_at: done, founder_points: 30 },
    { student_id: nehaId, chapter: 3, completed_at: done, founder_points: 30 },
    { student_id: nehaId, chapter: 4, last_scene: "answer-neha", founder_points: 10 }, // the 7th of 13 scenes
  ]).select("id");
  expect(saved.error).toBeNull();
  const answer = (chapter: number, prompt_type: string, picked_option: string | null, text: string | null) => ({ student_id: nehaId, chapter, prompt_type, picked_option, text, language: "hi" });
  const answered = await neha.from("prompt_answers").insert([
    answer(2, "founder_plan", null, "पानी की बोतल"),
    answer(1, "founder_plan", "water", "मम्मी को"),
    answer(1, "what_would_you", "family", null),
  ]).select("id");
  expect(answered.error).toBeNull();

  const room = await loadRoom(a, id);
  expect(room?.students.map((s) => [s.nickname, s.avatar, s.completed])).toEqual([["Arjun", "bird", 0], ["Neha", "bird", 3]]);
  const chapters = (i: number) => room?.students[i].chapters.map((c) => [c.status, c.percent]);
  expect(chapters(0)).toEqual([["open", 0], ["locked", 0], ["locked", 0], ["locked", 0], ["locked", 0]]);
  expect(chapters(1)).toEqual([["done", 100], ["done", 100], ["done", 100], ["started", 46], ["locked", 0]]);
  expect(room?.students.map((s) => s.points)).toEqual([0, 100]);
  expect(room).toMatchObject({ joinedToday: 2, ideas: { total: 2, today: 2 } });
  expect((await loadWork(a, id, nehaId))?.answers.map((x) => [x.chapter, x.prompt_type, x.picked_option, x.text])).toEqual([
    [1, "what_would_you", "family", null],
    [1, "founder_plan", "water", "मम्मी को"],
    [2, "founder_plan", null, "पानी की बोतल"],
  ]);
  expect(await loadWork(a, id, arjunId)).toEqual({ answers: [], choices: [] });
  expect(await loadWork(a, (await createRoom(a, "Other room")).id, nehaId)).toBeNull();
  expect(room?.averageCompleted).toBe(1.5);

  // Last active: move both into the past, then only Neha opens a page.
  const past = "2026-01-01T00:00:00+00:00";
  await setup.from("students").update({ last_active_at: past }).eq("room_id", id);
  expect((await neha.rpc("student_seen")).error).toBeNull();
  const seen = (await loadRoom(a, id))!;
  expect(Date.parse(seen.students[0].lastActiveAt)).toBe(Date.parse(past));
  expect(Math.abs(Date.parse(seen.now) - Date.parse(seen.students[1].lastActiveAt))).toBeLessThan(60_000);

  // Another signed-in person, and a student in the room, can do none of it.
  for (const other of [b, arjun]) {
    expect(await loadRoom(other, id)).toBeNull();
    expect(await loadWork(other, id, nehaId)).toBeNull();
    expect(await setRoomStatus(other, id, "paused")).toBe(false);
    expect(await setClassSize(other, id, 1)).toBe(false);
    expect(await removeStudent(other, nehaId)).toBe(false);
    expect(await deleteRoom(other, id)).toBe(false);
  }
  expect(await loadRoom(a, "not-an-id")).toBeNull();

  expect(await setClassSize(a, id, 32)).toBe(true);
  expect((await loadRoom(a, id))?.classSize).toBe(32);
  await expect(setClassSize(a, id, 501)).rejects.toThrow("Could not save the class size");
  expect(await setClassSize(a, id, null)).toBe(true);
  expect((await loadRoom(a, id))?.classSize).toBeNull();

  expect(await setRoomStatus(a, id, "paused")).toBe(true);
  expect((await loadRoom(a, id))?.status).toBe("paused");
  expect(await setRoomStatus(a, id, "open")).toBe(true);

  const progressOf = async (student: string) => (await setup.from("progress").select("id").eq("student_id", student)).data?.length;
  expect(await progressOf(nehaId)).toBe(4);
  expect(await removeStudent(a, nehaId)).toBe(true);
  expect(await progressOf(nehaId)).toBe(0);
  expect(await removeStudent(a, nehaId)).toBe(false);
  expect((await loadRoom(a, id))?.students.map((s) => s.nickname)).toEqual(["Arjun"]);

  expect(await deleteRoom(a, id)).toBe(true);
  expect(await loadRoom(a, id)).toBeNull();
  expect((await setup.from("students").select("id").eq("id", arjunId)).data).toEqual([]);
});
