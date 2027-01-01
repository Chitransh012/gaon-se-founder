// The teacher's Phase 11 work on the PREVIEW site (npm run check:report): five students who play
// differently, saved with the game's own code, then the real /api/class-report. Throwaway users, deleted at the
// end. Makes 2 real AI calls, and adds about 15 to the day's AI count.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin, createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createRoom, deleteRoom, loadRoom, loadWork, removeStudent } from "@/lib/backend/rooms";
import { markQuizAnswer } from "@/lib/quiz/review";
import { loadChapter } from "@/lib/story/chapter-files";
import { pickLists } from "@/lib/story/format";
import type { StorySave } from "@/lib/story/progress";
import { saveStory } from "@/lib/story/store";
import { joinRoom } from "@/lib/students/accounts";
import { describeClass, loadClass } from "./class-data";
import { hasLabel } from "./report";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";
const SITE = process.env.SITE ?? "https://preview-zzmz--gaon-se-founder.amplify.app";
const COOKIE = "__Host-amplifygen3.session_token";

type Db = ReturnType<typeof createClient>;
type Teacher = { db: Db; id: string; cookie: string };
let url: string;
let key: string;
let admin: ReturnType<typeof createServerAdmin>;
let server: Db;
let sunita: Teacher;
let other: Teacher;
let room: { id: string; code: string };
const userIds: string[] = [];
const NAMES = ["Kavita", "Imran", "अंजलि", "Bholu", "Pinky"] as const;
const ids = {} as Record<(typeof NAMES)[number], string>;
const dbs = {} as Record<(typeof NAMES)[number], Db>;
let kavitaCookie = "";

async function makeTeacher(name: string): Promise<Teacher> {
  const email = `gsf-report-${randomBytes(3).toString("hex")}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await admin.createUser({ email, password, name, data: { emailVerified: true } });
  if (error || !data.user) throw new Error(`create teacher: ${error?.code}`);
  userIds.push(data.user.id);
  const reply = await fetch(`${url}/auth/sign-in/email`, { method: "POST", headers: { apikey: key, "content-type": "application/json", origin: new URL(url).origin }, body: JSON.stringify({ email, password }) });
  const token = reply.headers.getSetCookie().map((c) => c.split(";")[0]).find((c) => /session_token=./.test(c))?.split("=").slice(1).join("=");
  if (!token) throw new Error(`teacher sign-in: ${reply.status}`);
  const db = createClient(url, key);
  await db.auth.signIn.email({ email, password });
  await db.from("teacher_profiles").insert({ display_name: name }).select("id");
  return { db, id: data.user.id, cookie: `${COOKIE}=${token}` };
}

/** Plays chapters 1 to `to` with the game's own save code. `tries`: on each choice, before the strongest option. */
async function play(db: Db, id: string, to: number, tries: number, words: string[], picks: Record<number, string>) {
  for (let n = 1; n <= to; n++) {
    const chapter = (await loadChapter(n))!;
    const save: StorySave = { lastScene: chapter.scenes.at(-1)!.id, completed: true, choices: {}, prompts: {} };
    for (const s of chapter.scenes) {
      if (s.type === "choice") {
        const best = s.choice.options.find((o) => o.best)!.id;
        save.choices[s.choice.no] = { first: tries > 1 ? s.choice.options.find((o) => !o.best)!.id : best, final: best, tries };
      } else if (s.type === "prompt") {
        const option = s.prompt.type === "founder_plan" && picks[n] ? picks[n] : pickLists(s.prompt).map((list) => list[0].id).join("+");
        save.prompts[s.prompt.type] = { option, text: s.prompt.type === "founder_plan" ? words[n - 1] : "Ask people first", language: "hi" };
      }
    }
    await saveStory(db, id, chapter, save);
  }
}

beforeAll(async () => {
  ({ BackendUrl: url, PublishableKey: key } = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" })));
  // markQuizAnswer uses the app's own server client.
  Object.assign(process.env, { AMPLIFY_BACKEND_URL: url, AMPLIFY_BACKEND_PUBLISHABLE_KEY: key, NODE_ENV: "development" });
  const awsCredentialsProvider = fromIni({ profile: "gsf" });
  admin = createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider });
  server = createClient(url, { awsCredentialsProvider });
  [sunita, other] = [await makeTeacher("Report test"), await makeTeacher("Other teacher")];
  room = await createRoom(sunita.db, "Report test");

  for (const nickname of NAMES) {
    const result = await joinRoom({ admin, db: server, url, key }, { code: room.code, nickname, avatar: "bird", pin: "1234" });
    if (!result.ok) throw new Error(`join: ${result.reason}`);
    const session = (await createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: { [COOKIE]: result.session.value } }).getSession()).data.session!;
    userIds.push(session.user.id);
    // Each student plays as themselves, so the database's rules apply.
    dbs[nickname] = createClient(url, key, { webTokenProvider: () => session.access_token });
    ids[nickname] = (await dbs[nickname].from("students").select("id").single()).data!.id as string;
    if (nickname === "Kavita") kavitaCookie = `__Host-gsf.student=${encodeURIComponent(result.session.value)}`;
  }
}, 90_000);

afterAll(async () => {
  for (const userId of userIds.reverse()) expect((await admin.deleteUser({ userId })).error).toBeNull();
  const left = (await server.from("students").select("id").in("id", Object.values(ids))).data;
  expect(left).toEqual([]);
});

const ask = async (cookie: string, roomId: string, lang = "en", type = "application/json") => {
  const reply = await fetch(`${SITE}/api/class-report`, { method: "POST", headers: { "content-type": type, cookie: `${cookie}; NEXT_LOCALE=${lang}` }, body: JSON.stringify({ roomId }) });
  return [reply.status, ((await reply.json().catch(() => ({}))) as { reason?: string }).reason ?? "saved"];
};

it("a class of five: report, limits, quiz marks and removal", async () => {
  // Who may ask.
  expect(await ask("", room.id)).toEqual([401, "signedOut"]);
  expect(await ask(kavitaCookie, room.id)).toEqual([401, "signedOut"]);
  expect(await ask(other.cookie, room.id)).toEqual([404, "gone"]);
  expect(await ask(sunita.cookie, "nope")).toEqual([404, "gone"]);
  expect(await ask(sunita.cookie, room.id, "en", "text/plain")).toEqual([415, "notJson"]);
  // Nobody has finished a chapter.
  expect(await ask(sunita.cookie, room.id)).toEqual([200, "notEnough"]);

  const as = (name: (typeof NAMES)[number], ...rest: [number, number, string[], Record<number, string>]) => play(dbs[name], ids[name], ...rest);
  await as("Kavita", 5, 1, ["दादी को, नल बहुत दूर है", "मटके वाला सस्ता फ़िल्टर", "बाज़ार का फ़िल्टर महँगा है", "टूटे तो नया कपड़ा लगाऊँगी", "हर घर में साफ़ पानी"], { 1: "water", 3: "farmers+under-20", 5: "designer" });
  // One finished: still not enough.
  expect(await ask(sunita.cookie, room.id)).toEqual([200, "notEnough"]);
  await Promise.all([
    as("Imran", 5, 4, ["Bus din mein ek baar aati hai", "Cycle se saaman pahunchana", "Buzurg log ke liye", "Cycle kharab ho to bhai ki cycle", "Gaon ki apni delivery"], { 1: "transport", 3: "families+rs-20-100", 5: "founder" }),
    as("अंजलि", 3, 2, ["Kavita के घर भी पानी नहीं आता, 9876543210", "पानी का टाइम बताने वाला बोर्ड", "सब घर वाले"], { 1: "water", 3: "families+free" }),
    as("Bholu", 1, 6, ["this is shit"], { 1: "phone" }),
  ]);
  await server.from("students").update({ last_active_at: new Date(Date.now() - 6 * 86_400_000).toISOString() }).eq("id", ids.Bholu);
  const quiz = (name: (typeof NAMES)[number], phase: string, earn: boolean | null, pen: boolean, problem: boolean) => ({ student_id: ids[name], phase, score: [earn, pen, problem].filter(Boolean).length, answers: [{ question: "earn", answer: "Achaar bechna", correct: earn }, { question: "pen", answer: pen ? 3 : 13, correct: pen }, { question: "problem", answer: problem ? "ask-people" : "ignore", correct: problem }] });
  expect((await server.from("quiz_results").insert([quiz("Kavita", "before", true, false, false), quiz("Kavita", "after", true, true, true), quiz("Imran", "before", false, true, false), quiz("Imran", "after", null, true, true), quiz("अंजलि", "before", false, false, false)]).select("id")).error).toBeNull();

  // What would be sent: no nickname, number or rude word.
  expect(await loadClass(other.db, room.id, other.id)).toBeNull();
  const { data } = await describeClass((await loadClass(sunita.db, room.id, sunita.id))!, (k) => k);
  for (const secret of [...NAMES, "9876543210", "shit", ...Object.values(ids)]) expect(data, secret).not.toContain(secret);

  // Two real reports, one in each language.
  let used = 0;
  for (const lang of ["en", "hi"] as const) {
    const write = () => (used++, ask(sunita.cookie, room.id, lang));
    let answer = await write();
    // Gemini is sometimes overloaded for a moment (HTTP 503): then the teacher presses the button again.
    if (answer[0] === 503) {
      console.log(`${lang}: failed once, asking again`);
      await new Promise((resolve) => setTimeout(resolve, 4000));
      answer = await write();
    }
    expect(answer).toEqual([200, "saved"]);
    const report = (await loadRoom(sunita.db, room.id))!.report!;
    console.log(JSON.stringify(report, null, 1));
    const all = JSON.stringify(report);
    expect(report.locale).toBe(lang);
    expect(all).not.toMatch(/\[\[|\]\]|\bS\d\d\b|9876543210/);
    expect(hasLabel(all)).toBe(false);
    expect(report.themes.length).toBeLessThanOrEqual(3);
    expect(NAMES.some((n) => report.highlights.join().includes(n))).toBe(true);
    for (const e of report.encourage) expect(NAMES).toContain(e.name);
  }
  expect((await loadRoom(other.db, room.id))).toBeNull();

  // 10 a day for a room, also when they all come at once. Failed tries count too.
  const claims = await Promise.all(Array.from({ length: 12 }, () => server.rpc("claim_class_report", { p_room: room.id, p_room_limit: 10, p_daily_limit: 450 })));
  expect(claims.filter((c) => c.data === "ok")).toHaveLength(10 - used);
  expect(await ask(sunita.cookie, room.id)).toEqual([429, "roomLimit"]);

  // The demo teacher's limit: 3 a day for all rooms together, and deleting a room gives nothing back.
  const rooms = [await createRoom(other.db, "Limit 1"), await createRoom(other.db, "Limit 2")];
  const claim = async (i: number, limit: number | null = 3) => (await server.rpc("claim_class_report", { p_room: rooms[i].id, p_room_limit: 10, p_daily_limit: 450, p_teacher_limit: limit })).data;
  expect((await Promise.all([claim(0), claim(0), claim(1), claim(1), claim(1)])).sort()).toEqual(["ok", "ok", "ok", "teacher_limit", "teacher_limit"]);
  expect(await deleteRoom(other.db, rooms[0].id)).toBe(true);
  rooms[0] = await createRoom(other.db, "Limit 3");
  expect(await claim(0)).toBe("teacher_limit");
  expect(await claim(0, null)).toBe("ok"); // other teachers have no such limit

  // The teacher marks Imran's answer: once, and again. Nobody else can, and no other answer can be marked.
  const mark = (who: Teacher, name: (typeof NAMES)[number], phase: string, question: string, correct: boolean) => markQuizAnswer(who.db, room.id, ids[name], phase, question, correct);
  const score = async () => (await server.from("quiz_results").select("score").eq("student_id", ids.Imran).eq("phase", "after").single()).data!.score;
  expect(await mark(other, "Imran", "after", "earn", true)).toBe(false);
  expect(await mark(sunita, "Imran", "after", "pen", false)).toBe(false);
  expect(await mark(sunita, "Kavita", "after", "earn", false)).toBe(false);
  expect(await score()).toBe(2);
  expect(await mark(sunita, "Imran", "after", "earn", true)).toBe(true);
  expect(await score()).toBe(3);
  expect(await mark(sunita, "Imran", "after", "earn", false)).toBe(true);
  expect(await score()).toBe(2);

  // The panel's first picks and tries.
  const work = (await loadWork(sunita.db, room.id, ids.Bholu))!;
  expect(work.choices.map((c) => c.tries)).toEqual([6, 6, 6]);
  expect(work.choices.every((c) => c.first_pick !== c.final_pick)).toBe(true);

  // A removed student isn't left behind in a saved report.
  const named = (await loadRoom(sunita.db, room.id))!.report!.students[0];
  expect(await removeStudent(sunita.db, named)).toBe(true);
  const reports = (await server.from("class_reports").select("report").eq("room_id", room.id)).data as { report: { students: string[] } }[];
  expect(reports.some((r) => r.report.students.includes(named))).toBe(false);
}, 170_000);
