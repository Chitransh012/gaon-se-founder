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
import { NEW_STORY, type StorySave } from "./progress";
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

it("saves scenes, picks and answers, resumes, refuses a paused room, and completes once", async () => {
  const { db, id } = arjun;
  const choices = {
    1: { first: "forget", final: "ask-people", tries: 2 },
    2: { first: "what-do-you-do", final: "what-do-you-do", tries: 1 },
    3: { first: "careless", final: "time-and-money", tries: 3 },
  };
  const own = { option: "own-idea", text: "Main bus stand par poochta, सबसे!", language: "en" } as const;
  const plan = { option: "water", text: "मम्मी को", language: "hi" } as const;
  const save = (lastScene: string, more: Partial<StorySave> = {}) => saveStory(db, id, chapter, { lastScene, completed: false, choices: {}, prompts: {}, ...more });
  expect(await loadStory(db, id, 1)).toEqual(NEW_STORY);

  expect(await save("what-to-do")).toEqual({ changed: false });
  await save("what-to-do", { choices: { 1: { first: "forget", final: "forget", tries: 1 } } });
  expect(await loadStory(db, id, 1)).toEqual({ ...NEW_STORY, lastScene: "what-to-do", choices: { 1: { first: "forget", final: "forget", tries: 1 } } });

  expect(await save("talk-ramesh", { choices: { 1: choices[1] } })).toEqual({ changed: true });
  const solved = { ...NEW_STORY, lastScene: "talk-ramesh", points: 10, choices: { 1: choices[1] } };
  expect(await loadStory(db, id, 1)).toEqual(solved);
  // The same save again, then an old one that arrives late.
  expect(await save("talk-ramesh", { choices: { 1: choices[1] } })).toEqual({ changed: false });
  await save("what-to-do", { choices: { 1: { first: "forget", final: "forget", tries: 1 } } });
  expect(await loadStory(db, id, 1)).toEqual(solved);

  // Paused: refused by the database, still readable. Then the same save works after reopening.
  const all = { choices, prompts: { what_would_you: own, founder_plan: plan }, completed: true };
  expect(await setRoomStatus(teacher, roomId, "paused")).toBe(true);
  await expect(save("your-problem", all)).rejects.toThrow("Could not save");
  await expect(saveStory(neha.db, neha.id, chapter, { ...NEW_STORY, lastScene: "what-to-do" })).rejects.toThrow("Could not save progress");
  expect(await loadStory(db, id, 1)).toEqual(solved);
  expect(await setRoomStatus(teacher, roomId, "open")).toBe(true);

  expect(await save("your-problem", { ...all, completed: false, prompts: { what_would_you: own } })).toEqual({ changed: true });
  expect(await save("your-problem", all)).toEqual({ changed: true });
  expect(await save("your-problem", all)).toEqual({ changed: false });
  expect(await loadStory(db, id, 1)).toEqual({ lastScene: "your-problem", points: 30, ...all });
  expect(await listProgress(db, id)).toEqual([{ chapter: 1, points: 30, completed: true }]);
  const rows = (await teacher.from("prompt_answers").select("prompt_type, picked_option, text, language").order("prompt_type")).data;
  expect(rows).toEqual([
    { prompt_type: "founder_plan", picked_option: "water", text: "मम्मी को", language: "hi" },
    { prompt_type: "what_would_you", picked_option: "own-idea", text: own.text, language: "en" },
  ]);

  // Chapter 2 ends with a prompt that has nothing to tap: only the words are stored.
  const two = (await loadChapter(2))!;
  const second: StorySave = {
    lastScene: "first-step",
    completed: true,
    choices: Object.fromEntries(["start-small", "free-first", "fix-free"].map((id, i) => [i + 1, { first: id, final: id, tries: 1 }])),
    prompts: { what_would_you: { option: "friends", text: "", language: "hi" }, founder_plan: { option: "", text: "पानी की बोतल", language: "hi" } },
  };
  expect(await saveStory(db, id, two, second)).toEqual({ changed: true });
  expect(await loadStory(db, id, 2)).toEqual({ ...second, points: 30 });
  expect((await teacher.from("prompt_answers").select("picked_option, text").eq("chapter", 2).order("prompt_type")).data).toEqual([
    { picked_option: null, text: "पानी की बोतल" },
    { picked_option: "friends", text: null },
  ]);

  // Chapter 3 ends with two lists to pick from: both picks share one column.
  const three = (await loadChapter(3))!;
  const third: StorySave = {
    lastScene: "your-price",
    completed: true,
    choices: Object.fromEntries(["rs-230", "screen-guards", "business-box"].map((id, i) => [i + 1, { first: id, final: id, tries: 1 }])),
    prompts: { what_would_you: { option: "covers", text: "", language: "hi" }, founder_plan: { option: "shopkeepers+rs-20-100", text: "रोज़ काम आएगा", language: "hi" } },
  };
  expect(await saveStory(db, id, three, third)).toEqual({ changed: true });
  expect(await loadStory(db, id, 3)).toEqual({ ...third, points: 30 });

  // A classmate sees none of it and can't write into it; the teacher's dashboard shows it.
  expect(await listProgress(neha.db, id)).toEqual([]);
  await expect(saveStory(neha.db, id, chapter, { ...NEW_STORY, lastScene: "problem" })).rejects.toThrow();
  expect((await loadRoom(teacher, roomId))?.students.map((s) => [s.nickname, s.completed])).toEqual([["Arjun", 3], ["Neha", 0]]);
});
