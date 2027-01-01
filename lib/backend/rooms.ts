// A teacher's rooms. `db` is always the client that runs AS the signed-in teacher
// (requireTeacher().db), so row-level security limits every read and write to her own rooms.
import "server-only";
import { randomInt } from "node:crypto";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { loadChapter } from "@/lib/story/chapter-files";
import { PROMPT_TYPES, type PromptType } from "@/lib/story/format";
import { openChapter } from "@/lib/story/progress";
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

/** "open": can be played, not started yet. "locked": an earlier chapter isn't finished. */
export type ChapterStatus = "done" | "started" | "open" | "locked";

export interface StudentChapter {
  status: ChapterStatus;
  /** How far through its scenes, 0 to 100. */
  percent: number;
}

export interface RoomStudent {
  id: string;
  nickname: string;
  avatar: string | null;
  joinedAt: string;
  lastActiveAt: string;
  /** Chapters 1 to 5, in order. */
  chapters: StudentChapter[];
  completed: number;
  /** Founder Points, all chapters together. */
  points: number;
}

export interface RoomDetail extends Room {
  /** How many are in the class, if the teacher said so. */
  classSize: number | null;
  students: RoomStudent[];
  /** Chapters finished per student, on average (0 to 5). */
  averageCompleted: number;
  joinedToday: number;
  /** The students' own business ideas: their "founder plan" answers, one in each chapter. */
  ideas: { total: number; today: number };
  /** The server's clock, so "2 minutes ago" is right even if the teacher's phone clock isn't. */
  now: string;
}

/** One room with its students, sorted by nickname. Null: no such room, or not hers. */
export async function loadRoom(db: TeacherDb, id: string): Promise<RoomDetail | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await db
    .from("rooms")
    .select("id, name, code, status, class_size, students(id, nickname, avatar, created_at, last_active_at, progress(chapter, last_scene, completed_at, founder_points), prompt_answers(prompt_type, created_at))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the room: ${error.code} ${error.message}`);
  if (!data) return null;

  type Row = {
    id: string;
    nickname: string;
    avatar: string | null;
    created_at: string;
    last_active_at: string;
    progress: { chapter: number; last_scene: string | null; completed_at: string | null; founder_points: number }[];
    prompt_answers: { prompt_type: string; created_at: string }[];
  };
  const { students: rows, class_size: classSize, ...room } = data as Room & { class_size: number | null; students: Row[] };
  const stories = await Promise.all(Array.from({ length: CHAPTER_COUNT }, (_, i) => loadChapter(i + 1)));
  const now = new Date();
  const isToday = (time: string) => indianDate(new Date(time)) === indianDate(now);
  const students = rows
    .map((s): RoomStudent => {
      const playable = openChapter(s.progress.filter((p) => p.completed_at).map((p) => p.chapter));
      const chapters = stories.map((story, i): StudentChapter => {
        const row = s.progress.find((p) => p.chapter === i + 1);
        if (row?.completed_at) return { status: "done", percent: 100 };
        if (!row) return { status: i + 1 <= playable ? "open" : "locked", percent: 0 };
        const scenes = story?.scenes ?? [];
        const at = scenes.findIndex((scene) => scene.id === row.last_scene); // the scenes before it are behind them
        return { status: "started", percent: at > 0 ? Math.round((at / scenes.length) * 100) : 0 };
      });
      return {
        id: s.id,
        nickname: s.nickname,
        avatar: s.avatar,
        joinedAt: s.created_at,
        lastActiveAt: s.last_active_at,
        chapters,
        completed: chapters.filter((c) => c.status === "done").length,
        points: s.progress.reduce((sum, p) => sum + p.founder_points, 0),
      };
    })
    .sort((a, b) => a.nickname.localeCompare(b.nickname, "hi", { numeric: true }));
  const total = students.reduce((sum, s) => sum + s.completed, 0);
  const ideas = rows.flatMap((s) => s.prompt_answers.filter((a) => a.prompt_type === "founder_plan"));
  return {
    ...room,
    classSize,
    students,
    averageCompleted: students.length ? total / students.length : 0,
    joinedToday: rows.filter((s) => isToday(s.created_at)).length,
    ideas: { total: ideas.length, today: ideas.filter((a) => isToday(a.created_at)).length },
    now: now.toISOString(),
  };
}

/** The calendar day in India, whatever clock the server runs on. */
const indianDate = (time: Date) => time.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export interface StoredAnswer {
  chapter: number;
  prompt_type: PromptType;
  picked_option: string | null;
  text: string | null;
}

/** What one student answered, in the order of the story. Null: not in this room, or not hers. */
export async function loadAnswers(db: TeacherDb, roomId: string, studentId: string): Promise<StoredAnswer[] | null> {
  if (!isUuid(roomId) || !isUuid(studentId)) return null;
  const { data, error } = await db
    .from("students")
    .select("id, prompt_answers(chapter, prompt_type, picked_option, text)")
    .eq("id", studentId)
    .eq("room_id", roomId)
    .maybeSingle();
  if (error) throw new Error(`Could not load the answers: ${error.code} ${error.message}`);
  if (!data) return null;
  const order = (a: StoredAnswer) => a.chapter * 10 + PROMPT_TYPES.indexOf(a.prompt_type);
  return (data as unknown as { prompt_answers: StoredAnswer[] }).prompt_answers.sort((a, b) => order(a) - order(b));
}

// These four return false when nothing changed: the room or student is already gone, or was
// never hers (row-level security makes both look the same).

export async function setRoomStatus(db: TeacherDb, id: string, status: Room["status"]): Promise<boolean> {
  return changedOne("change the room", await db.from("rooms").update({ status }).eq("id", id).select("id"));
}

/** Null: not set. */
export async function setClassSize(db: TeacherDb, id: string, size: number | null): Promise<boolean> {
  return changedOne("save the class size", await db.from("rooms").update({ class_size: size }).eq("id", id).select("id"));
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
