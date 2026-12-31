// A teacher's rooms. `db` is always the client that runs AS the signed-in teacher
// (requireTeacher().db), so row-level security limits every read and write to her own rooms.
import "server-only";
import { randomInt } from "node:crypto";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { isUuid } from "@/lib/uuid";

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

export type ChapterStatus = "done" | "started" | "new";

export interface RoomStudent {
  id: string;
  nickname: string;
  avatar: string | null;
  joinedAt: string;
  lastActiveAt: string;
  /** Chapters 1 to 5, in order. */
  chapters: ChapterStatus[];
  completed: number;
}

export interface RoomDetail extends Room {
  students: RoomStudent[];
  /** Chapters finished per student, on average (0 to 5). */
  averageCompleted: number;
  /** The server's clock, so "2 minutes ago" is right even if the teacher's phone clock isn't. */
  now: string;
}

/** One room with its students, sorted by nickname. Null: no such room, or not hers. */
export async function loadRoom(db: TeacherDb, id: string): Promise<RoomDetail | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await db
    .from("rooms")
    .select("id, name, code, status, students(id, nickname, avatar, created_at, last_active_at, progress(chapter, completed_at))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the room: ${error.code} ${error.message}`);
  if (!data) return null;

  type Row = { id: string; nickname: string; avatar: string | null; created_at: string; last_active_at: string; progress: { chapter: number; completed_at: string | null }[] };
  const { students: rows, ...room } = data as Room & { students: Row[] };
  const students = rows
    .map((s): RoomStudent => {
      const chapters = Array.from({ length: CHAPTER_COUNT }, (_, i): ChapterStatus => {
        const row = s.progress.find((p) => p.chapter === i + 1);
        return !row ? "new" : row.completed_at ? "done" : "started";
      });
      return {
        id: s.id,
        nickname: s.nickname,
        avatar: s.avatar,
        joinedAt: s.created_at,
        lastActiveAt: s.last_active_at,
        chapters,
        completed: chapters.filter((c) => c === "done").length,
      };
    })
    .sort((a, b) => a.nickname.localeCompare(b.nickname, "hi", { numeric: true }));
  const total = students.reduce((sum, s) => sum + s.completed, 0);
  return { ...room, students, averageCompleted: students.length ? total / students.length : 0, now: new Date().toISOString() };
}

// These three return false when nothing changed: the room or student is already gone, or was
// never hers (row-level security makes both look the same).

export async function setRoomStatus(db: TeacherDb, id: string, status: Room["status"]): Promise<boolean> {
  return changedOne("change the room", await db.from("rooms").update({ status }).eq("id", id).select("id"));
}

/** The database deletes the student's progress, answers and points along with them. */
export async function removeStudent(db: TeacherDb, id: string): Promise<boolean> {
  return changedOne("remove the student", await db.from("students").delete().eq("id", id).select("id"));
}

/** The database deletes the room's students and all their work along with it. */
export async function deleteRoom(db: TeacherDb, id: string): Promise<boolean> {
  return changedOne("delete the room", await db.from("rooms").delete().eq("id", id).select("id"));
}

function changedOne(what: string, { data, error }: { data: unknown[] | null; error: { code: string; message: string } | null }) {
  if (error) throw new Error(`Could not ${what}: ${error.code} ${error.message}`);
  return data?.length === 1;
}
