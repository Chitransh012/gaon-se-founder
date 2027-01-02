// Puts the sample class (lib/demo/sample-class.ts) into the database. Nothing else: no test data.
//
//   npm run seed:demo                  the preview site
//   npm run seed:demo -- production    the live site (ask first)
//
// 1. the demo room, which signed-out visitors see on /demo. It belongs to a hidden account nobody can use.
// 2. the demo teacher (lib/demo/account.ts), already verified, with a protected sample room of its own.
//
// Safe to run again at any time: it makes both rooms new, and sets the demo teacher's password back to
// DEMO_TEACHER_PASSWORD. Rooms that visitors created in the demo account stay.
//
// Needs: AWS credentials for profile gsf (aws login --profile gsf), and DEMO_TEACHER_PASSWORD in .env.local,
// the same as the environment's variable (aws amplifygen3 var list -e <preview|production>).

import { execSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { runnerImport } from "vite";

const PROFILE = "gsf";
const ENV = process.argv[2] ?? "preview";
if (!["preview", "production"].includes(ENV)) throw new Error(`Unknown environment "${ENV}": use preview or production.`);
process.env.AWS_PROFILE = PROFILE;
process.env.AWS_REGION = "ap-south-1";

const root = fileURLToPath(new URL("../", import.meta.url)).replaceAll("\\", "/");
process.loadEnvFile(`${root}.env.local`);
const PASSWORD = process.env.DEMO_TEACHER_PASSWORD;
if (!PASSWORD || PASSWORD.length < 8) throw new Error("DEMO_TEACHER_PASSWORD is missing in .env.local (at least 8 letters).");

/** Loads the app's own TypeScript, with its "@/" imports. */
const load = async (path) => (await runnerImport(`${root}${path}`, { configFile: false, root, logLevel: "error", resolve: { alias: [{ find: /^@\//, replacement: root }] } })).module;
const { DEMO_ROOM, SAMPLE_ROOM, sampleRows } = await load("lib/demo/sample-class.ts");
const { DEMO_EMAIL } = await load("lib/demo/account.ts");
const story = [1, 2, 3, 4, 5].map((n) => JSON.parse(readFileSync(`${root}content/chapters/ch${n}.json`, "utf8")));

const { BackendUrl: url } = JSON.parse(execSync(`aws amplifygen3 backend info -e ${ENV} --output json`, { encoding: "utf8" }));
if (!url) throw new Error(`Could not read the ${ENV} backend's address.`);
const aws = fromIni({ profile: PROFILE });
const admin = createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider: aws });
const db = createClient(url, { awsCredentialsProvider: aws }); // service_role: skips row-level security

/** The result's data, or stops the script. */
async function must(what, call) {
  const { data, error } = await call;
  if (error) throw new Error(`${what}: ${error.code ?? ""} ${error.message}`);
  return data;
}

/** The account with this email, made if it isn't there, with this password. Everybody signed in to it is signed out. */
async function account(email, name, password) {
  const { users } = await must("find account", admin.listUsers({ search: { field: "email", value: email } }));
  const found = users.find((u) => u.email === email);
  if (!found) return (await must("create account", admin.createUser({ email, password, name, data: { emailVerified: true } }))).user.id;
  const userId = found.id;
  await must("name account", admin.updateUser({ userId, data: { name, emailVerified: true } }));
  await must("set password", admin.setUserPassword({ userId, newPassword: password }));
  await must("end sessions", admin.revokeUserSessions({ userId }));
  return userId;
}

async function makeRoom({ code, name }, teacher_id, kind) {
  const old = await must("find old room", db.from("rooms").select("id, teacher_id").eq("code", code).maybeSingle());
  if (old) {
    if (old.teacher_id !== teacher_id) throw new Error(`Room ${code} belongs to somebody else. Nothing was deleted.`);
    await must("unlock old room", db.from("rooms").update({ is_sample: false }).eq("id", old.id).select("id"));
    await must("delete old room", db.from("rooms").delete().eq("id", old.id).select("id"));
  }
  const now = new Date();
  const { id } = await must("create room", db.from("rooms").insert({ code, name, teacher_id, created_at: now.toISOString(), is_demo: kind === "is_demo" }).select("id").single());
  const rows = sampleRows(id, story, now, randomUUID);
  // Nobody can sign in as these students: they have no account, and no PIN gives this.
  rows.students = rows.students.map((s) => ({ ...s, pin_hash: `none$${randomBytes(24).toString("hex")}` }));
  for (const [table, list] of Object.entries(rows)) await must(`fill ${table}`, db.from(table).insert(list).select("id"));
  // Last: from now on, the database refuses changes to it.
  if (kind === "is_sample") await must("lock room", db.from("rooms").update({ is_sample: true }).eq("id", id).select("id"));
  console.log(`${name} (${code}): ${Object.entries(rows).map(([table, list]) => `${list.length} ${table}`).join(", ")}`);
}

const hidden = await account("demo.room@gaonsefounder.invalid", "Demo room", randomBytes(32).toString("base64url"));
const teacher = await account(DEMO_EMAIL, "Demo Teacher", PASSWORD);
if (!(await must("find profile", db.from("teacher_profiles").select("id").eq("user_id", teacher).maybeSingle())))
  await must("create profile", db.from("teacher_profiles").insert({ user_id: teacher, display_name: "Demo Teacher", school: "Sample School" }).select("id"));
await makeRoom(DEMO_ROOM, hidden, "is_demo");
await makeRoom(SAMPLE_ROOM, teacher, "is_sample");
console.log(`Done on ${ENV}. The demo teacher is ${DEMO_EMAIL}.`);
