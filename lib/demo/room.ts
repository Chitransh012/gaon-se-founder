// The room behind /demo, read as a signed-out visitor: row-level security lets those see demo rooms only,
// and change nothing.
import "server-only";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { loadRoom, loadWork } from "@/lib/backend/rooms";
import { backendConfig } from "@/lib/backend/server";
import { DEMO_ROOM } from "./sample-class";

async function findDemoRoom() {
  const { url, key } = backendConfig();
  const db = createClient(url, key);
  const { data, error } = await db.from("rooms").select("id").eq("code", DEMO_ROOM.code).eq("is_demo", true).maybeSingle();
  if (error) throw new Error(`Could not find the demo room: ${error.code} ${error.message}`);
  return data && { db, id: (data as { id: string }).id };
}

/** Null: `npm run seed:demo` hasn't run on this backend yet. */
export async function loadDemoRoom(locale: string) {
  const room = await findDemoRoom();
  return room && loadRoom(room.db, room.id, locale);
}

export async function loadDemoWork(studentId: string) {
  const room = await findDemoRoom();
  return room && loadWork(room.db, room.id, studentId);
}
