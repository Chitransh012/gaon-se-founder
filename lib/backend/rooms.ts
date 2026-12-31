// A teacher's rooms. `db` is always the client that runs AS the signed-in teacher
// (requireTeacher().db), so row-level security limits every read and write to her own rooms.
import "server-only";
import { randomInt } from "node:crypto";
import type { createClient } from "@aws-amplifygen3/backend-client-js";

type TeacherDb = ReturnType<typeof createClient>;

export interface Room {
  id: string;
  name: string;
  code: string;
  status: "open" | "paused";
}

// Easy to read from a blackboard: no 0/O, no 1/I/L. No vowels either, so a code can't
// accidentally spell a rude word.
const LETTERS = "BCDFGHJKMNPQRSTVWXYZ";
const DIGITS = "23456789";
const pick = (from: string) => Array.from({ length: 3 }, () => from[randomInt(from.length)]).join("");

/** Three letters, three digits, like GSF-482 (about 4 million different codes). */
export const newRoomCode = () => `${pick(LETTERS)}-${pick(DIGITS)}`;

/** Newest first, each with its number of students. */
export async function listRooms(db: TeacherDb): Promise<(Room & { students: number })[]> {
  const { data, error } = await db
    .from("rooms")
    .select("id, name, code, status, students(id)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load rooms: ${error.code} ${error.message}`);
  return (data as (Room & { students: { id: string }[] })[]).map((room) => ({ ...room, students: room.students.length }));
}

/**
 * Creates an open room with a new code. The database allows each code only once; a teacher
 * can't see other teachers' codes, so we find out by trying, and pick another if it is taken.
 */
export async function createRoom(db: TeacherDb, name: string, makeCode: () => string = newRoomCode): Promise<Room> {
  for (let tries = 1; ; tries++) {
    const { data, error } = await db.from("rooms").insert({ name, code: makeCode() }).select("id, name, code, status").single();
    if (!error) return data as Room;
    // WRITE_CONFLICT is how the backend tells a signed-in user "already exists" (it also uses it
    // for "not allowed", so trying again is pointless then, but harmless).
    if (error.code !== "WRITE_CONFLICT" || tries === 5) throw new Error(`Could not create the room: ${error.code} ${error.message}`);
  }
}
