// A teacher's rooms. `db` is always the client that runs AS the signed-in teacher
// (requireTeacher().db), so row-level security limits every read and write to her own rooms.
import "server-only";
import { randomInt } from "node:crypto";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { buildPlan, type FounderPlan } from "@/lib/ending/plan";
import type { Phase } from "@/lib/quiz/quiz";
import type { ScoredAnswer } from "@/lib/quiz/score";
import type { ClassReport } from "@/lib/report/report";
import { loadChapter } from "@/lib/story/chapter-files";
import { openChapter } from "@/lib/story/progress";
import { listAnswers, listChoices, type StoredAnswer, type StoredChoice } from "@/lib/story/store";
import { isUuid } from "@/lib/uuid";

type TeacherDb = ReturnType<typeof createClient>;

export interface Room {
  id: string;
  name: string;
  code: string;
  status: "open" | "paused";
}

/** The sample room, which the database protects from every change. Nobody can join it. */
type Locked = { is_demo: boolean; is_sample: boolean };
const isLocked = (room: Locked) => room.is_demo || room.is_sample;

// Easy to read from a blackboard: no 0/O, no 1/I/L. No vowels either, so a code can't
// accidentally spell a rude word.
const LETTERS = "BCDFGHJKMNPQRSTVWXYZ";
const DIGITS = "23456789";
const pick = (from: string) => Array.from({ length: 3 }, () => from[randomInt(from.length)]).join("");

/** Three letters, three digits, like GSF-482 (about 4 million different codes). */
export const newRoomCode = () => `${pick(LETTERS)}-${pick(DIGITS)}`;

/** Newest first, each with its number of students. */
export async function listRooms(db: TeacherDb): Promise<(Room & { students: number; locked: boolean })[]> {
  const { data, error } = await db
    .from("rooms")
    .select("id, name, code, status, is_demo, is_sample, students(id)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load rooms: ${error.code} ${error.message}`);
  return (data as (Room & Locked & { students: { id: string }[] })[]).map(({ id, name, code, status, students, ...marks }) => ({ id, name, code, status, students: students.length, locked: isLocked(marks) }));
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
  /** Their quizzes, with what was right. */
  quiz: Partial<Record<Phase, ScoredAnswer[]>>;
  /** For the Ideas Wall: the problem they chose and their first small step. Null: neither yet. Safe to show to the class. */
  idea: Pick<FounderPlan, "problem" | "step"> | null;
}

export interface RoomDetail extends Room {
  /** The sample class: "Sample data" is shown everywhere, and nothing in it can be changed. */
  locked: boolean;
  /** How many are in the class, if the teacher said so. */
  classSize: number | null;
  students: RoomStudent[];
  /** Chapters finished per student, on average (0 to 5). */
  averageCompleted: number;
  joinedToday: number;
  /** The students' own business ideas: their "founder plan" answers, one in each chapter. */
  ideas: { total: number; today: number };
  /** The newest AI Class Report. */
  report: (ClassReport & { generatedAt: string }) | null;
  /** The server's clock, so "2 minutes ago" is right even if the teacher's phone clock isn't. In the sample class, time stands still. */
  now: string;
}

/**
 * One room with its students, sorted by nickname. Null: no such room, or not hers.
 * `locale`: the sample class has a report in each language.
 */
export async function loadRoom(db: TeacherDb, id: string, locale?: string): Promise<RoomDetail | null> {
  if (!isUuid(id)) return null;
  const [{ data, error }, reports] = await Promise.all([
    db
      .from("rooms")
      .select("id, name, code, status, class_size, is_demo, is_sample, created_at, students(id, nickname, avatar, created_at, last_active_at, progress(chapter, last_scene, completed_at, founder_points), prompt_answers(chapter, prompt_type, picked_option, text, created_at), quiz_results(phase, answers))")
      .eq("id", id)
      .maybeSingle(),
    db.from("class_reports").select("report, generated_at").eq("room_id", id).order("generated_at", { ascending: false }).limit(1),
  ]);
  if (reports.error) throw new Error(`Could not load the report: ${reports.error.code} ${reports.error.message}`);
  if (error) throw new Error(`Could not load the room: ${error.code} ${error.message}`);
  if (!data) return null;

  type Row = {
    id: string;
    nickname: string;
    avatar: string | null;
    created_at: string;
    last_active_at: string;
    progress: { chapter: number; last_scene: string | null; completed_at: string | null; founder_points: number }[];
    prompt_answers: (Pick<StoredAnswer, "chapter" | "prompt_type" | "picked_option" | "text"> & { created_at: string })[];
    quiz_results: { phase: Phase; answers: ScoredAnswer[] }[];
  };
  type Report = { report: ClassReport; generated_at: string };
  let [latest] = reports.data as Report[];
  const { students: rows, class_size: classSize, is_demo, is_sample, created_at, ...room } = data as Room & Locked & { class_size: number | null; created_at: string; students: Row[] };
  const locked = isLocked({ is_demo, is_sample });
  if (locked && locale && latest && latest.report.locale !== locale) {
    const other = await db.from("class_reports").select("report, generated_at").eq("room_id", id).eq("report->>locale", locale).order("generated_at", { ascending: false }).limit(1);
    if (other.error) throw new Error(`Could not load the report: ${other.error.code} ${other.error.message}`);
    latest = (other.data as Report[])[0] ?? latest;
  }
  const stories = await Promise.all(Array.from({ length: CHAPTER_COUNT }, (_, i) => loadChapter(i + 1)));
  // Nobody plays in the sample class: without this, everyone in it would look away for weeks.
  const now = locked ? new Date(created_at) : new Date();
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
        quiz: Object.fromEntries(s.quiz_results.map((q) => [q.phase, q.answers])),
        idea: ideaOf(s.prompt_answers),
      };
    })
    .sort((a, b) => a.nickname.localeCompare(b.nickname, "hi", { numeric: true }));
  const total = students.reduce((sum, s) => sum + s.completed, 0);
  const ideas = rows.flatMap((s) => s.prompt_answers.filter((a) => a.prompt_type === "founder_plan"));
  return {
    ...room,
    locked,
    classSize,
    students,
    averageCompleted: students.length ? total / students.length : 0,
    joinedToday: rows.filter((s) => isToday(s.created_at)).length,
    ideas: { total: ideas.length, today: ideas.filter((a) => isToday(a.created_at)).length },
    report: latest ? { ...latest.report, generatedAt: latest.generated_at } : null,
    now: now.toISOString(),
  };
}

/** From the answers, not from the finished plan: the wall fills up from Chapter 1 on. */
function ideaOf(answers: Pick<StoredAnswer, "chapter" | "prompt_type" | "picked_option" | "text">[]): RoomStudent["idea"] {
  if (!answers.some((a) => a.prompt_type === "founder_plan" && a.chapter <= 2)) return null;
  const { problem, step } = buildPlan(answers);
  return { problem, step };
}

/** The calendar day in India, whatever clock the server runs on. */
const indianDate = (time: Date) => time.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export interface StudentWork {
  answers: StoredAnswer[];
  choices: StoredChoice[];
}

/** What one student answered and chose, in the order of the story. Null: not in this room, or not hers. */
export async function loadWork(db: TeacherDb, roomId: string, studentId: string): Promise<StudentWork | null> {
  if (!isUuid(roomId) || !isUuid(studentId)) return null;
  const { data, error } = await db.from("students").select("id").eq("id", studentId).eq("room_id", roomId).maybeSingle();
  if (error) throw new Error(`Could not load the student: ${error.code} ${error.message}`);
  if (!data) return null;
  const [answers, choices] = await Promise.all([listAnswers(db, studentId), listChoices(db, studentId)]);
  return { answers, choices };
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
