// The founder plan on the PREVIEW site, through the real /api/plan (npm run check:ending). One throwaway
// teacher and two students, deleted at the end. Makes at most 1 real AI call.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin, createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createRoom, setRoomStatus } from "@/lib/backend/rooms";
import { failsTextChecks } from "@/lib/safety";
import { joinRoom } from "@/lib/students/accounts";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";
const SITE = process.env.SITE ?? "https://preview-zzmz--gaon-se-founder.amplify.app";

type Db = ReturnType<typeof createClient>;
type Student = { db: Db; id: string; cookie: string };
let admin: ReturnType<typeof createServerAdmin>;
let server: Db;
let teacher: Db;
let roomId: string;
let arjun: Student;
let neha: Student;
const userIds: string[] = [];

beforeAll(async () => {
  const { BackendUrl: url, PublishableKey: key } = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" }));
  const awsCredentialsProvider = fromIni({ profile: "gsf" });
  admin = createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider });
  server = createClient(url, { awsCredentialsProvider });
  const email = `gsf-ending-${randomBytes(3).toString("hex")}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await admin.createUser({ email, password, name: "Ending test", data: { emailVerified: true } });
  if (error || !data.user) throw new Error(`create teacher: ${error?.code}`);
  userIds.push(data.user.id);
  teacher = createClient(url, key);
  await teacher.auth.signIn.email({ email, password });
  await teacher.from("teacher_profiles").insert({ display_name: "Ending test" }).select("id");
  const room = await createRoom(teacher, "Ending test");
  roomId = room.id;
  const join = async (nickname: string): Promise<Student> => {
    const result = await joinRoom({ admin, db: server, url, key }, { code: room.code, nickname, avatar: "bird", pin: "1234" });
    if (!result.ok) throw new Error(`join: ${result.reason}`);
    const session = (await createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: { "__Host-amplifygen3.session_token": result.session.value } }).getSession()).data.session;
    if (!session) throw new Error("no session after joining");
    userIds.push(session.user.id);
    const db = createClient(url, key, { webTokenProvider: () => session.access_token });
    return { db, id: (await db.from("students").select("id").single()).data!.id as string, cookie: `__Host-gsf.student=${encodeURIComponent(result.session.value)}` };
  };
  [arjun, neha] = [await join("Arjun"), await join("Neha")];
});

afterAll(async () => {
  for (const userId of userIds.reverse()) expect((await admin.deleteUser({ userId })).error).toBeNull();
});

const ask = async (who: Student, cookie = who.cookie) =>
  (await fetch(`${SITE}/api/plan`, { method: "POST", headers: { "content-type": "application/json", cookie: `${cookie}; NEXT_LOCALE=hi` }, body: JSON.stringify({ studentId: who.id }) })).status;
const page = async (path: string, who: Student) => {
  const reply = await fetch(SITE + path, { headers: { cookie: `${who.cookie}; NEXT_LOCALE=en` }, redirect: "manual" });
  const html = await reply.text();
  // A page with a loading screen has already answered 200 when it redirects: Next.js then puts the address in the page.
  return { to: reply.headers.get("location") ?? html.match(/http-equiv="refresh" content="\d+;url=([^"]+)"/)?.[1], html };
};
/** All five answers and the final quiz, as the game would have saved them. */
async function finish(who: Student, words: string[]) {
  const picks = ["water", null, "farmers+under-20", null, "designer"];
  const saved = await who.db.from("prompt_answers").insert(words.map((text, i) => ({ student_id: who.id, chapter: i + 1, prompt_type: "founder_plan", picked_option: picks[i], text, language: "hi" }))).select("id");
  expect(saved.error).toBeNull();
  const quiz = (phase: string) => ({ student_id: who.id, phase, answers: [{ question: "earn", answer: "dukaan", correct: true }], score: 1 });
  expect((await server.from("quiz_results").insert([quiz("before"), quiz("after")]).select("id")).error).toBeNull();
}
const plans = async (who: Student) => (await who.db.from("founder_plans").select("plan, missions, completed_at")).data!;

it("makes the plan once, from the student's own answers, and only the server can", async () => {
  // Not before the final quiz, and not for somebody else.
  expect(await ask(arjun)).toBe(403);
  expect(await ask(arjun, neha.cookie)).toBe(409);
  expect(await ask(arjun, "")).toBe(401);
  const tooEarly = await page("/student/certificate", arjun);
  expect(tooEarly.to).toContain("/student/map");
  expect(tooEarly.html).not.toContain("Young Founder certificate for Arjun");

  const words = ["मम्मी और दादी को", "मटके वाला फ़िल्टर बनाना, 9876543210 पर बताओ", "बाज़ार का फ़िल्टर महँगा है", "फ़िल्टर टूटे तो नया कपड़ा लगाना", "हर घर में साफ़ पानी"];
  await finish(arjun, words);
  // Twice at the same moment: one plan.
  expect(await Promise.all([ask(arjun), ask(arjun)])).toEqual([200, 200]);
  const [row, ...more] = await plans(arjun);
  expect(more).toEqual([]);
  expect(row.missions).toEqual(["water", "designer", "backup"]);
  expect(row.completed_at).not.toBeNull();
  expect(row.plan).toMatchObject({ problem: { pick: "water", words: words[0] }, step: { words: "मटके वाला फ़िल्टर बनाना, … पर बताओ" }, price: { who: "farmers", howMuch: "under-20" }, dream: { job: "designer" } });
  // The AI can be at its limit for the day: then the lines are null and the page shows the fixed ones.
  const { lines } = row.plan.summary as { lines: [string, string] | null };
  console.log("summary:", lines);
  if (lines) {
    expect(lines).toHaveLength(2);
    expect(failsTextChecks(lines.join(" "))).toBe(false);
    expect(lines.join(" ")).toMatch(/\p{Script=Devanagari}/u);
  }
  // Nobody can write one through the Data API.
  for (const db of [arjun.db, neha.db, teacher]) expect((await db.from("founder_plans").insert({ student_id: neha.id, plan: {}, missions: [] }).select("id")).error).not.toBeNull();
  expect((await arjun.db.from("founder_plans").update({ missions: [] }).eq("student_id", arjun.id).select("id")).data ?? []).toEqual([]);
  expect(await plans(neha)).toEqual([]); // and a classmate doesn't see it

  // One-letter and rude answers still make a full plan. Her AI calls for today are used up first: the fixed lines.
  for (let i = 0; i < 15; i++) await server.rpc("claim_ai_call", { p_student: neha.id, p_student_limit: 15, p_daily_limit: 450 });
  await finish(neha, ["a", "?", "x", "this is shit", "b"]);

  // Paused: no new plan, but the notebook and the certificate still open.
  expect(await setRoomStatus(teacher, roomId, "paused")).toBe(true);
  expect(await ask(neha)).toBe(423);
  const notebook = (await page("/student/notebook", arjun)).html;
  for (const part of [words[0], "My founder plan", "Water diary", "Young Founder certificate for Arjun", "Before the story", "After the story"]) expect(notebook, part).toContain(part);
  expect((await page("/student/certificate", arjun)).html).toContain("Young Founder certificate for Arjun");
  expect(await setRoomStatus(teacher, roomId, "open")).toBe(true);
  expect(await ask(neha)).toBe(200);
  expect((await plans(neha))[0].plan).toMatchObject({ summary: { lines: null }, problem: { pick: "water", words: null }, backup: { words: null } });
  expect((await page("/student/notebook", neha)).html).toContain("You saw a real problem and made your own plan for it.");
}, 90_000);
