// Row-level security check against the PREVIEW backend, through the Data API.
//
//   npm run check:rls
//
// Creates two test teachers and one test student (throwaway @example.com accounts with random
// passwords that are never printed), builds a small class plus a demo room, then checks what
// each person - and a signed-out visitor - can and cannot read and write. Every test user is
// deleted at the end, which deletes all their test rows too (on delete cascade).
//
// Setup rows that only server code may write (demo room, student rows, coach replies,
// quiz results, founder plans, class reports) are written as service_role, signed with the `gsf` AWS profile.
// Needs: AWS credentials for profile gsf (aws login --profile gsf).

import { execSync } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { fromIni } from "@aws-sdk/credential-providers";

const PROFILE = "gsf";
const ENV = "preview"; // never production
process.env.AWS_PROFILE = PROFILE;
process.env.AWS_REGION = "ap-south-1";

// ---------- connection ----------
const info = JSON.parse(
  execSync(`aws amplifygen3 backend info -e ${ENV} --output json`, { encoding: "utf8" }),
);
const URL = info.BackendUrl;
const KEY = info.PublishableKey;
if (!URL || !KEY) throw new Error("Could not read the preview backend URL and publishable key.");

const aws = fromIni({ profile: PROFILE });
const admin = createServerAdmin({ baseUrl: `${URL}/auth`, awsCredentialsProvider: aws });
const svc = createClient(URL, { awsCredentialsProvider: aws }); // service_role: bypasses RLS
const anon = createClient(URL, KEY); // never signs in

// ---------- tiny test helpers ----------
const results = [];
const check = (who, what, ok, detail = "") => results.push({ who, what, ok, detail });
const ids = (rows) => new Set((rows ?? []).map((r) => r.id));
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
const fmt = (s) => `{${[...s].map((x) => label.get(x) ?? x.slice(0, 8)).join(", ")}}`;
const seeded = new Set();
const label = new Map(); // id -> readable name, for the report

/** Reading `table` as `client` must return exactly the rows in `expected`. */
async function sees(who, client, table, expected, columns = "id") {
  const { data, error } = await client.from(table).select(columns);
  if (error) return check(who, `reads ${table}`, false, `error ${error.code}: ${error.message}`);
  const got = ids(data);
  // Signed-out visitors also see the sample class of /demo (npm run seed:demo).
  if (client === anon) for (const id of seeded) got.delete(id);
  const want = new Set(expected);
  check(who, `reads ${table} -> ${fmt(want)}`, sameSet(got, want), sameSet(got, want) ? "" : `got ${fmt(got)}`);
}

/** A write must be refused: an error, or (update/delete) no row affected. */
async function refused(who, what, promise) {
  const { data, error } = await promise;
  const ok = Boolean(error) || (Array.isArray(data) && data.length === 0);
  check(who, what, ok, error ? `refused (${error.code})` : ok ? "0 rows affected" : `ALLOWED: ${JSON.stringify(data)}`);
}

/** A write must succeed and affect exactly one row. */
async function allowed(who, what, promise) {
  const { data, error } = await promise;
  const ok = !error && Array.isArray(data) && data.length === 1;
  check(who, what, ok, error ? `error ${error.code}: ${error.message}` : ok ? "" : `affected ${data?.length ?? 0} rows`);
  return data?.[0];
}

/** Insert as service_role and return the new row's id. */
async function setup(table, row, name) {
  const { data, error } = await svc.from(table).insert(row).select("id").single();
  if (error) throw new Error(`setup insert into ${table} failed: ${error.code} ${error.message}`);
  label.set(data.id, name);
  return data.id;
}

const run = randomBytes(3).toString("hex");
const roomCode = () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => Array.from(randomBytes(3), (b) => abc[b % abc.length]).join("");
  return `${pick()}-${pick()}`;
};
const hashPin = (pin) => {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(pin, salt, 32).toString("hex")}`;
};

// ---------- test users ----------
const users = {}; // role -> { id, email, client }
async function makeUser(role, { verified = true } = {}) {
  const email = `gsf-rls-${role}-${run}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await admin.createUser({ email, password, name: `RLS test ${role}`, data: { emailVerified: verified } });
  if (error) throw new Error(`createUser ${role}: ${error.code ?? ""} ${error.message}`);
  const id = data?.user?.id ?? data?.id;
  users[role] = { id, email };
  const client = createClient(URL, KEY);
  const signIn = await client.auth.signIn.email({ email, password });
  if (signIn.error) throw new Error(`sign-in ${role}: ${signIn.error.code ?? ""} ${signIn.error.message}`);
  users[role].client = client;
  return client;
}

const samples = []; // rooms to unlock before the clean-up

async function main() {
  for (const table of ["rooms", "students", "progress", "choices", "prompt_answers", "coach_replies", "quiz_results", "founder_plans", "class_reports"]) {
    const { data, error } = await anon.from(table).select("id");
    if (error) throw new Error(`reading ${table} signed out: ${error.code} ${error.message}`);
    for (const { id } of data) seeded.add(id);
  }
  const A = await makeUser("teacher-a");
  const B = await makeUser("teacher-b");
  // Unverified, like the hidden student accounts planned for Phase 4.2.
  const S = await makeUser("student", { verified: false });

  // --- an unverified account can't become a teacher, and so can't create rooms ---
  await refused("Student", "creates a teacher profile (email not verified)", S.from("teacher_profiles").insert({ display_name: "Not a teacher" }).select("id"));
  await refused("Student", "creates a room (has no teacher profile)", S.from("rooms").insert({ name: "Hack", code: roomCode() }).select("id"));

  // --- teachers set themselves up (as themselves, through RLS) ---
  const profA = await allowed("Teacher A", "creates own teacher profile", A.from("teacher_profiles").insert({ display_name: "Test Teacher A", school: "Test School" }).select("id"));
  const profB = await allowed("Teacher B", "creates own teacher profile", B.from("teacher_profiles").insert({ display_name: "Test Teacher B" }).select("id"));
  label.set(profA?.id, "profile A");
  label.set(profB?.id, "profile B");
  const roomA = (await allowed("Teacher A", "creates a room", A.from("rooms").insert({ name: "RLS Class A", code: roomCode() }).select("id")))?.id;
  const roomB = (await allowed("Teacher B", "creates a room", B.from("rooms").insert({ name: "RLS Class B", code: roomCode() }).select("id")))?.id;
  if (!roomA || !roomB) throw new Error("Teachers could not create rooms; stopping.");
  label.set(roomA, "room A");
  label.set(roomB, "room B");

  // --- server-only setup: demo room (owned by A), students, AI rows ---
  const roomD = await setup("rooms", { name: "RLS Demo", code: roomCode(), teacher_id: users["teacher-a"].id, is_demo: true }, "demo room");
  const stS = await setup("students", { user_id: users.student.id, room_id: roomA, nickname: "Arjun", pin_hash: hashPin("4821") }, "student");
  const stD = await setup("students", { user_id: null, room_id: roomD, nickname: "Demo Neha", pin_hash: hashPin("1234") }, "demo student");

  // --- the student writes their own rows ---
  const prS = (await allowed("Student", "saves own progress", S.from("progress").insert({ student_id: stS, chapter: 1, last_scene: "s3", founder_points: 50 }).select("id")))?.id;
  const chS = (await allowed("Student", "saves own choice", S.from("choices").insert({ student_id: stS, chapter: 1, choice_no: 1, first_pick: "b" }).select("id")))?.id;
  const anS = (await allowed("Student", "saves own answer", S.from("prompt_answers").insert({ student_id: stS, chapter: 1, prompt_type: "idea", text: "Phone repair stall", language: "en" }).select("id")))?.id;
  await refused("Student", "answers the same prompt twice", S.from("prompt_answers").insert({ student_id: stS, chapter: 1, prompt_type: "idea", text: "again", language: "en" }).select("id"));
  // Quiz scores come from the server only: nobody can send one, in any way the Data API offers.
  const quiz = (phase) => ({ student_id: stS, phase, answers: [1, 0, 2], score: 3 });
  for (const phase of ["before", "after"]) await refused("Student", `saves a made-up ${phase}-quiz score`, S.from("quiz_results").insert(quiz(phase)).select("id"));
  await refused("Student", "upserts a made-up score", S.from("quiz_results").upsert(quiz("before"), { onConflict: "student_id,phase" }).select("id"));
  await refused("Teacher A", "saves a score for her student", A.from("quiz_results").insert(quiz("before")).select("id"));
  await refused("Signed out", "saves a score", anon.from("quiz_results").insert(quiz("before")).select("id"));
  const { data: fakes } = await svc.from("quiz_results").select("id").eq("student_id", stS);
  check("Server check", "no made-up score was stored", fakes?.length === 0);
  const qzS = await setup("quiz_results", { ...quiz("before"), score: 1 }, "quiz S");
  // Founder plans too: the server makes them from the answers.
  const plan = { student_id: stS, plan: { problem: "made up" }, missions: [], completed_at: new Date().toISOString() };
  await refused("Student", "saves a made-up founder plan", S.from("founder_plans").insert(plan).select("id"));
  await refused("Student", "upserts a made-up founder plan", S.from("founder_plans").upsert(plan, { onConflict: "student_id" }).select("id"));
  await refused("Teacher A", "saves a plan for her student", A.from("founder_plans").insert(plan).select("id"));
  await refused("Signed out", "saves a plan", anon.from("founder_plans").insert(plan).select("id"));
  const { data: fakePlans } = await svc.from("founder_plans").select("id").eq("student_id", stS);
  check("Server check", "no made-up plan was stored", fakePlans?.length === 0);
  const fpS = await setup("founder_plans", { ...plan, plan: { problem: "phones" } }, "plan S");
  [[prS, "progress S"], [chS, "choice S"], [anS, "answer S"]].forEach(([id, n]) => id && label.set(id, n));

  const crS = await setup("coach_replies", { answer_id: anS, reply_text: "Good idea!", check_fired: [] }, "reply S");
  const prD = await setup("progress", { student_id: stD, chapter: 1, founder_points: 80 }, "progress D");
  const anD = await setup("prompt_answers", { student_id: stD, chapter: 1, prompt_type: "idea", text: "Water", language: "hi" }, "answer D");
  const crD = await setup("coach_replies", { answer_id: anD, reply_text: "Badhiya!", check_fired: ["masked"] }, "reply D");
  const rpA = await setup("class_reports", { room_id: roomA, report: { themes: ["phones"] } }, "report A");
  const rpD = await setup("class_reports", { room_id: roomD, report: { themes: ["water"] } }, "report D");

  // ===== Teacher A: her rooms (incl. the demo room she owns) and all their students' rows =====
  await sees("Teacher A", A, "teacher_profiles", [profA.id]);
  await sees("Teacher A", A, "rooms", [roomA, roomD]);
  await sees("Teacher A", A, "students", [stS, stD]);
  await sees("Teacher A", A, "progress", [prS, prD]);
  await sees("Teacher A", A, "choices", [chS]);
  await sees("Teacher A", A, "prompt_answers", [anS, anD]);
  await sees("Teacher A", A, "coach_replies", [crS, crD]);
  await sees("Teacher A", A, "quiz_results", [qzS]);
  await sees("Teacher A", A, "founder_plans", [fpS]);
  await sees("Teacher A", A, "class_reports", [rpA, rpD]);
  await allowed("Teacher A", "pauses her room", A.from("rooms").update({ status: "paused" }).eq("id", roomA).select("id"));
  await allowed("Teacher A", "reopens her room", A.from("rooms").update({ status: "open" }).eq("id", roomA).select("id"));
  await allowed("Teacher A", "sets her class size", A.from("rooms").update({ class_size: 32 }).eq("id", roomA).select("id"));
  const roomT = (await allowed("Teacher A", "creates a second room", A.from("rooms").insert({ name: "Temp", code: roomCode() }).select("id")))?.id;
  await allowed("Teacher A", "deletes that room", A.from("rooms").delete().eq("id", roomT).select("id"));
  await refused("Teacher A", "makes her room a demo room (is_demo)", A.from("rooms").update({ is_demo: true }).eq("id", roomA).select("id"));
  await refused("Teacher A", "reads students' PIN hashes", A.from("students").select("id, pin_hash"));
  await refused("Teacher A", "writes a coach reply", A.from("coach_replies").insert({ answer_id: anS, reply_text: "x" }).select("id"));
  await refused("Teacher A", "edits a student's progress", A.from("progress").update({ founder_points: 999 }).eq("id", prS).select("id"));

  // ===== Teacher B: only her own empty room =====
  await sees("Teacher B", B, "teacher_profiles", [profB.id]);
  await sees("Teacher B", B, "rooms", [roomB]);
  for (const t of ["students", "progress", "choices", "prompt_answers", "coach_replies", "quiz_results", "founder_plans", "class_reports"]) {
    await sees("Teacher B", B, t, []);
  }
  await refused("Teacher B", "pauses Teacher A's room", B.from("rooms").update({ status: "paused" }).eq("id", roomA).select("id"));
  await refused("Teacher B", "sets Teacher A's class size", B.from("rooms").update({ class_size: 1 }).eq("id", roomA).select("id"));
  await refused("Teacher B", "deletes Teacher A's room", B.from("rooms").delete().eq("id", roomA).select("id"));
  await refused("Teacher B", "creates a room owned by Teacher A", B.from("rooms").insert({ name: "Fake", code: roomCode(), teacher_id: users["teacher-a"].id }).select("id"));
  await refused("Teacher B", "removes Teacher A's student", B.from("students").delete().eq("id", stS).select("id"));

  // ===== Student: only their own rows =====
  await sees("Student", S, "students", [stS]);
  await sees("Student", S, "progress", [prS]);
  await sees("Student", S, "choices", [chS]);
  await sees("Student", S, "prompt_answers", [anS]);
  await sees("Student", S, "coach_replies", [crS]);
  await sees("Student", S, "quiz_results", [qzS]);
  await sees("Student", S, "founder_plans", [fpS]);
  for (const t of ["rooms", "class_reports", "teacher_profiles"]) await sees("Student", S, t, []);
  await allowed("Student", "updates own progress", S.from("progress").update({ founder_points: 70 }).eq("id", prS).select("id"));
  await allowed("Student", "changes own nickname", S.from("students").update({ nickname: "Arjun K" }).eq("id", stS).select("id"));
  await refused("Student", "writes their own last-active time", S.from("students").update({ last_active_at: "2020-01-01" }).eq("id", stS).select("id"));
  await refused("Student", "removes themselves", S.from("students").delete().eq("id", stS).select("id"));
  await refused("Student", "saves progress for another student", S.from("progress").insert({ student_id: stD, chapter: 2 }).select("id"));
  await refused("Student", "edits another student's progress", S.from("progress").update({ founder_points: 0 }).eq("id", prD).select("id"));
  await refused("Student", "changes own before-quiz score", S.from("quiz_results").update({ score: 3 }).eq("id", qzS).select("id"));
  await refused("Student", "deletes own before-quiz", S.from("quiz_results").delete().eq("id", qzS).select("id"));
  await refused("Student", "upserts over own score", S.from("quiz_results").upsert(quiz("before"), { onConflict: "student_id,phase" }).select("id"));
  await refused("Teacher A", "changes her student's score", A.from("quiz_results").update({ score: 3 }).eq("id", qzS).select("id"));
  await refused("Student", "changes own founder plan", S.from("founder_plans").update({ plan: { problem: "changed" } }).eq("id", fpS).select("id"));
  await refused("Student", "upserts over own founder plan", S.from("founder_plans").upsert(plan, { onConflict: "student_id" }).select("id"));
  await refused("Student", "deletes own founder plan", S.from("founder_plans").delete().eq("id", fpS).select("id"));
  await refused("Teacher A", "changes her student's plan", A.from("founder_plans").update({ missions: ["x"] }).eq("id", fpS).select("id"));
  await refused("Student", "adds themselves to another room", S.from("students").insert({ room_id: roomB, nickname: "X", pin_hash: "x".repeat(40) }).select("id"));
  await refused("Student", "writes their own coach reply", S.from("coach_replies").insert({ answer_id: anS, reply_text: "x" }).select("id"));
  for (const [who, client] of [["Student", S], ["Teacher A", A], ["Signed out", anon]])
    await refused(who, "uses up the AI calls", client.rpc("claim_ai_call", { p_student: null, p_student_limit: 1, p_daily_limit: 1 }));
  for (const [who, client] of [["Student", S], ["Teacher A", A], ["Signed out", anon]])
    await refused(who, "uses up a room's class reports", client.rpc("claim_class_report", { p_room: roomA, p_room_limit: 1, p_daily_limit: 1 }));
  await refused("Student", "reads the AI counters", S.from("ai_calls_per_day").select("day"));
  await refused("Teacher A", "reads the report counters", A.from("report_calls_per_room").select("day"));
  for (const [who, client] of [["Student", S], ["Teacher A", A], ["Teacher B", B], ["Signed out", anon]]) {
    await refused(who, "writes a class report", client.from("class_reports").insert({ room_id: roomA, report: { progress: "made up" } }).select("id"));
    await refused(who, "changes a class report", client.from("class_reports").update({ report: {} }).eq("id", rpA).select("id"));
    await refused(who, "deletes a class report", client.from("class_reports").delete().eq("id", rpA).select("id"));
  }
  await refused("Student", "reads own PIN hash", S.from("students").select("id, pin_hash"));

  // ===== Signed-out visitor: demo data only =====
  await sees("Signed out", anon, "rooms", [roomD]);
  await sees("Signed out", anon, "students", [stD]);
  await sees("Signed out", anon, "progress", [prD]);
  await sees("Signed out", anon, "prompt_answers", [anD]);
  await sees("Signed out", anon, "coach_replies", [crD]);
  await sees("Signed out", anon, "class_reports", [rpD]);
  for (const t of ["choices", "quiz_results", "founder_plans"]) await sees("Signed out", anon, t, []);
  await refused("Signed out", "reads teacher profiles", anon.from("teacher_profiles").select("id"));
  await refused("Signed out", "reads PIN hashes", anon.from("students").select("id, pin_hash"));
  await refused("Signed out", "creates a room", anon.from("rooms").insert({ name: "Anon", code: roomCode() }).select("id"));
  await refused("Signed out", "calls student_seen", anon.rpc("student_seen"));
  await refused("Signed out", "saves progress", anon.from("progress").insert({ student_id: stD, chapter: 2 }).select("id"));

  // ===== Paused room: the database refuses the student's writes; reading still works =====
  await allowed("Teacher A", "pauses her room", A.from("rooms").update({ status: "paused" }).eq("id", roomA).select("id"));
  const who = "Paused student";
  const newRows = {
    progress: { student_id: stS, chapter: 2 },
    choices: { student_id: stS, chapter: 1, choice_no: 2, first_pick: "a" },
    prompt_answers: { student_id: stS, chapter: 2, prompt_type: "idea", text: "x", language: "en" },
  };
  for (const [table, row] of Object.entries(newRows)) await refused(who, `adds to ${table}`, S.from(table).insert(row).select("id"));
  const changes = {
    progress: [prS, { founder_points: 80 }],
    choices: [chS, { final_pick: "a", tries: 2 }],
    prompt_answers: [anS, { text: "changed" }],
  };
  for (const [table, [id, change]] of Object.entries(changes)) await refused(who, `changes ${table}`, S.from(table).update(change).eq("id", id).select("id"));
  for (const [table, [id]] of Object.entries(changes)) await sees(who, S, table, [id]);
  await sees(who, S, "coach_replies", [crS]);
  await sees(who, S, "quiz_results", [qzS]);
  await sees(who, S, "founder_plans", [fpS]);

  await allowed("Teacher A", "reopens her room", A.from("rooms").update({ status: "open" }).eq("id", roomA).select("id"));
  for (const [table, row] of Object.entries(newRows)) await allowed("Reopened student", `adds to ${table}`, S.from(table).insert(row).select("id"));
  for (const table of ["progress", "choices", "prompt_answers"]) await allowed("Reopened student", `changes ${table}`, S.from(table).update(changes[table][1]).eq("id", changes[table][0]).select("id"));

  // ===== The demo teacher's sample room: nobody can change it, its owner neither, nor the server =====
  const C = await makeUser("demo-teacher");
  const profC = await allowed("Demo teacher", "creates own teacher profile", C.from("teacher_profiles").insert({ display_name: "Test Teacher C" }).select("id"));
  label.set(profC?.id, "profile C");
  const roomP = await setup("rooms", { name: "RLS Sample", code: roomCode(), teacher_id: users["demo-teacher"].id }, "sample room");
  const stP = await setup("students", { user_id: null, room_id: roomP, nickname: "Sample Neha", pin_hash: hashPin("1234") }, "sample student");
  await allowed("Server", "locks the sample room", svc.from("rooms").update({ is_sample: true }).eq("id", roomP).select("id"));
  samples.push(roomP);
  await sees("Demo teacher", C, "rooms", [roomP]);
  await sees("Demo teacher", C, "students", [stP]);
  await sees("Signed out", anon, "rooms", [roomD]);
  for (const [who, client] of [["Demo teacher", C], ["Server", svc]]) {
    await refused(who, "pauses the sample room", client.from("rooms").update({ status: "paused" }).eq("id", roomP).select("id"));
    await refused(who, "renames the sample room", client.from("rooms").update({ name: "Hacked" }).eq("id", roomP).select("id"));
    await refused(who, "deletes the sample room", client.from("rooms").delete().eq("id", roomP).select("id"));
    await refused(who, "removes a sample student", client.from("students").delete().eq("id", stP).select("id"));
    await refused(who, "resets a sample student's PIN", client.from("students").update({ pin_hash: hashPin("9999") }).eq("id", stP).select("id"));
    await refused(who, "renames a sample student", client.from("students").update({ nickname: "Hacked" }).eq("id", stP).select("id"));
    await refused(who, "adds a student to the sample room", client.from("students").insert({ room_id: roomP, nickname: "New", pin_hash: hashPin("1234") }).select("id"));
  }
  await refused("Demo teacher", "sets the sample room's class size", C.from("rooms").update({ class_size: 9 }).eq("id", roomP).select("id"));
  await refused("Demo teacher", "unlocks the sample room", C.from("rooms").update({ is_sample: false }).eq("id", roomP).select("id"));
  await refused("Demo teacher", "changes the shared profile", C.from("teacher_profiles").update({ display_name: "Hacked" }).eq("id", profC.id).select("id"));
  await refused("Demo teacher", "deletes the shared profile", C.from("teacher_profiles").delete().eq("id", profC.id).select("id"));
  const gone = await admin.deleteUser({ userId: users["demo-teacher"].id });
  check("Server", "deletes the demo teacher's account", Boolean(gone.error), gone.error ? `refused (${gone.error.code})` : "ALLOWED");
  const ownC = (await allowed("Demo teacher", "creates an own room", C.from("rooms").insert({ name: "Judge", code: roomCode() }).select("id")))?.id;
  label.set(ownC, "judge's room");
  const stJ = await setup("students", { user_id: null, room_id: ownC, nickname: "Own student", pin_hash: hashPin("1234") }, "own student");
  await allowed("Demo teacher", "pauses the own room", C.from("rooms").update({ status: "paused" }).eq("id", ownC).select("id"));
  await allowed("Server", "resets a PIN in the own room", svc.from("students").update({ pin_hash: hashPin("9999") }).eq("id", stJ).select("id"));
  await allowed("Demo teacher", "removes a student from the own room", C.from("students").delete().eq("id", stJ).select("id"));
  await allowed("Demo teacher", "deletes the own room", C.from("rooms").delete().eq("id", ownC).select("id"));
  await refused("Teacher A", "creates a sample room", A.from("rooms").insert({ name: "Fake", code: roomCode(), is_sample: true }).select("id"));
  await refused("Teacher A", "makes her room a sample room", A.from("rooms").update({ is_sample: true }).eq("id", roomA).select("id"));
  // /demo's room: its owner can't change it either.
  await refused("Teacher A", "pauses the demo room", A.from("rooms").update({ status: "paused" }).eq("id", roomD).select("id"));
  await refused("Teacher A", "deletes the demo room", A.from("rooms").delete().eq("id", roomD).select("id"));
  await refused("Teacher A", "removes a demo student", A.from("students").delete().eq("id", stD).select("id"));
  for (const [table, id] of [["rooms", roomD], ["students", stD], ["class_reports", rpD], ["coach_replies", crD]]) await refused("Signed out", `deletes from ${table}`, anon.from(table).delete().eq("id", id).select("id"));
  const { data: kept } = await svc.from("rooms").select("name, status, is_sample, students(nickname)").eq("id", roomP).single();
  check("Server check", "the sample room is unchanged", kept?.name === "RLS Sample" && kept.status === "open" && kept.is_sample && kept.students.length === 1 && kept.students[0].nickname === "Sample Neha");

  // ===== Nothing above changed A's data behind the scenes =====
  const { data: still } = await svc.from("rooms").select("id, status").eq("id", roomA).single();
  check("Server check", "room A still exists and is open", still?.status === "open");
  const { data: stillSt } = await svc.from("students").select("id").eq("id", stS);
  check("Server check", "Teacher A's student still exists", stillSt?.length === 1);
  const { data: scores } = await svc.from("quiz_results").select("phase, score").eq("student_id", stS);
  check("Server check", "the quiz score is still the server's", scores?.length === 1 && scores[0].phase === "before" && scores[0].score === 1);
  const { data: plans } = await svc.from("founder_plans").select("plan").eq("student_id", stS);
  check("Server check", "the founder plan is still the server's", plans?.length === 1 && plans[0].plan.problem === "phones");
}

async function cleanup() {
  for (const id of samples) await svc.from("rooms").update({ is_sample: false }).eq("id", id);
  // Deleting a user cascades: teacher -> profile, rooms -> students -> all their rows.
  for (const [role, u] of Object.entries(users)) {
    if (!u.id) continue;
    const { error } = await admin.deleteUser({ userId: u.id });
    console.log(error ? `  ! could not delete ${role} (${u.email}): ${error.code} ${error.message}` : `  deleted test user ${u.email}`);
  }
  const leftovers = [];
  const testIds = [...label.keys()].filter(Boolean);
  for (const table of ["teacher_profiles", "rooms", "students", "progress", "prompt_answers", "coach_replies", "class_reports"]) {
    const { data } = await svc.from(table).select("id").in("id", testIds);
    if (data?.length) leftovers.push(`${data.length} ${table}`);
  }
  console.log(leftovers.length ? `  ! leftover test rows: ${leftovers.join(", ")}` : "  no test rows left behind");
}

let failed = false;
try {
  await main();
} catch (e) {
  failed = true;
  console.error(`\nStopped early: ${e.message}`);
} finally {
  const width = Math.max(...results.map((r) => r.who.length));
  console.log(`\nRLS check on ${ENV} (${results.length} checks)\n`);
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.who.padEnd(width)}  ${r.what}${r.detail ? `  [${r.detail}]` : ""}`);
  }
  console.log("\nCleaning up:");
  await cleanup();
  const bad = results.filter((r) => !r.ok).length;
  console.log(`\n${bad || failed ? `FAILED: ${bad} check(s)` : "ALL PASSED"}`);
  process.exitCode = bad || failed ? 1 : 0;
}
