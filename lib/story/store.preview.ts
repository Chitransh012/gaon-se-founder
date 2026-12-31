// Saving a chapter, tested against the PREVIEW backend with the app's real code
// (npm run check:story). One throwaway teacher and two students, deleted at the end.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin, createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createRoom, loadRoom, setRoomStatus } from "@/lib/backend/rooms";
import { joinRoom } from "@/lib/students/accounts";
import { loadChapter } from "./chapter-files";
import type { Chapter } from "./format";
import { NEW_STORY } from "./progress";
import { listProgress, loadStory, saveStory } from "./store";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";

type Db = ReturnType<typeof createClient>;
type Student = { db: Db; id: string };
let admin: ReturnType<typeof createServerAdmin>;
let teacher: Db;
let roomId: string;
let arjun: Student;
let neha: Student;
let chapter: Chapter;
const userIds: string[] = [];

beforeAll(async () => {
  const { BackendUrl: url, PublishableKey: key } = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" }));
  const awsCredentialsProvider = fromIni({ profile: "gsf" });
  admin = createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider });
  const setup = createClient(url, { awsCredentialsProvider }); // service_role: only for joining
  const email = `gsf-story-${randomBytes(3).toString("hex")}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await admin.createUser({ email, password, name: "Story test", data: { emailVerified: true } });
  if (error || !data.user) throw new Error(`create teacher: ${error?.code}`);
  userIds.push(data.user.id);
  teacher = createClient(url, key);
  await teacher.auth.signIn.email({ email, password });
  await teacher.from("teacher_profiles").insert({ display_name: "Story test" }).select("id");
  const room = await createRoom(teacher, "Story test");
  roomId = room.id;

  const join = async (nickname: string): Promise<Student> => {
    const result = await joinRoom({ admin, db: setup, url, key }, { code: room.code, nickname, avatar: "bird", pin: "1234" });
    if (!result.ok) throw new Error(`join: ${result.reason}`);
    const auth = createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: { "__Host-amplifygen3.session_token": result.session.value } });
    const session = (await auth.getSession()).data.session;
    if (!session) throw new Error("no session after joining");
    userIds.push(session.user.id);
    const db = createClient(url, key, { webTokenProvider: () => session.access_token });
    return { db, id: (await db.from("students").select("id").single()).data!.id as string };
  };
  [arjun, neha] = [await join("Arjun"), await join("Neha")];
  chapter = (await loadChapter(1))!;
});

afterAll(async () => {
  for (const userId of userIds.reverse()) expect((await admin.deleteUser({ userId })).error).toBeNull();
});

it("saves scenes and picks, resumes, refuses a paused room, and completes once", async () => {
  const { db, id } = arjun;
  const save = (lastScene: string, picks: [string, string, number] | null, completed = false) =>
    saveStory(db, id, chapter, { lastScene, completed, choices: picks ? { 1: { first: picks[0], final: picks[1], tries: picks[2] } } : {} });
  expect(await loadStory(db, id, 1)).toEqual(NEW_STORY);

  expect(await save("market", null)).toEqual({ changed: false });
  await save("market", ["wait", "wait", 1]);
  expect(await loadStory(db, id, 1)).toEqual({ lastScene: "market", completed: false, points: 0, choices: { 1: { first: "wait", final: "wait", tries: 1 } } });

  expect(await save("roof", ["wait", "ask-people", 2])).toEqual({ changed: true });
  const solved = { lastScene: "roof", completed: false, points: 10, choices: { 1: { first: "wait", final: "ask-people", tries: 2 } } };
  expect(await loadStory(db, id, 1)).toEqual(solved);
  // The same save again, then an old one that arrives late.
  expect(await save("roof", ["wait", "ask-people", 2])).toEqual({ changed: false });
  await save("market", ["wait", "wait", 1]);
  expect(await loadStory(db, id, 1)).toEqual(solved);

  // Paused: refused by the database, still readable. Then the same save works after reopening.
  expect(await setRoomStatus(teacher, roomId, "paused")).toBe(true);
  await expect(save("roof", ["wait", "ask-people", 2], true)).rejects.toThrow("Could not save progress");
  await expect(saveStory(neha.db, neha.id, chapter, { lastScene: "market", completed: false, choices: {} })).rejects.toThrow("Could not save progress");
  expect(await loadStory(db, id, 1)).toEqual(solved);
  expect(await setRoomStatus(teacher, roomId, "open")).toBe(true);
  expect(await save("roof", ["wait", "ask-people", 2], true)).toEqual({ changed: true });
  expect(await listProgress(db, id)).toEqual([{ chapter: 1, points: 10, completed: true }]);

  // A classmate sees none of it and can't write into it; the teacher's dashboard shows it.
  expect(await listProgress(neha.db, id)).toEqual([]);
  await expect(saveStory(neha.db, id, chapter, { lastScene: "home", completed: false, choices: {} })).rejects.toThrow();
  expect((await loadRoom(teacher, roomId))?.students.map((s) => [s.nickname, s.completed])).toEqual([["Arjun", 1], ["Neha", 0]]);
});
