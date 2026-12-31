// A teacher's rooms, tested against the PREVIEW backend with the app's real code
// (npm run check:rooms). Two throwaway teachers, deleted at the end with their rooms.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni } from "@aws-sdk/credential-providers";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createRoom, listRooms, newRoomCode } from "./rooms";

process.env.AWS_PROFILE = "gsf";
process.env.AWS_REGION = "ap-south-1";

type Db = ReturnType<typeof createClient>;
let admin: ReturnType<typeof createServerAdmin>;
let setup: Db; // service_role: only to add test students, never used by the rooms code
let a: Db;
let b: Db;
const userIds: string[] = [];

beforeAll(async () => {
  const info = JSON.parse(execSync("aws amplifygen3 backend info -e preview --output json", { encoding: "utf8" }));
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

  expect(await listRooms(a)).toEqual([{ ...second, students: 0 }, { ...first, students: 2 }]);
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
