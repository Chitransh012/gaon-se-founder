// Reads and saves a student's story progress. `db` is always the client that runs AS the
// signed-in student, so row-level security applies: own rows only, and no writes in a paused room.
import "server-only";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import type { SafetyCheck } from "@/lib/safety";
import { PROMPT_TYPES, type Chapter, type PromptType } from "./format";
import { mergeStory, NEW_STORY, type Answer, type StoryProgress, type StorySave } from "./progress";

type StudentDb = ReturnType<typeof createClient>;
type DbError = { code?: string; message?: string } | null;

/** A linked row, where there can be at most one. The Data API may send it bare or in a list. */
type One<T> = T | T[] | null;
const one = <T>(row: One<T>): T | null => (Array.isArray(row) ? row[0] : row) ?? null;

function must(what: string, error: DbError) {
  if (error) throw new Error(`Could not ${what}: ${error.code} ${error.message}`);
}

export interface ChapterProgress {
  chapter: number;
  points: number;
  completed: boolean;
}

/** Every chapter this student has started. */
export async function listProgress(db: StudentDb, studentId: string): Promise<ChapterProgress[]> {
  const { data, error } = await db.from("progress").select("chapter, founder_points, completed_at").eq("student_id", studentId);
  must("load progress", error);
  return (data as { chapter: number; founder_points: number; completed_at: string | null }[]).map((row) => ({
    chapter: row.chapter,
    points: row.founder_points,
    completed: row.completed_at !== null,
  }));
}

async function read(db: StudentDb, studentId: string, chapter: number) {
  const [progress, choices, prompts] = await Promise.all([
    db.from("progress").select("last_scene, completed_at, founder_points").eq("student_id", studentId).eq("chapter", chapter).maybeSingle(),
    db.from("choices").select("choice_no, first_pick, final_pick, tries").eq("student_id", studentId).eq("chapter", chapter),
    db.from("prompt_answers").select("prompt_type, picked_option, text, language").eq("student_id", studentId).eq("chapter", chapter),
  ]);
  must("load the story", progress.error ?? choices.error ?? prompts.error);
  const row = progress.data as { last_scene: string | null; completed_at: string | null; founder_points: number } | null;
  const picks = choices.data as { choice_no: number; first_pick: string; final_pick: string | null; tries: number }[];
  const answers = prompts.data as { prompt_type: PromptType; picked_option: string | null; text: string | null; language: Answer["language"] }[];
  const story: StoryProgress = {
    lastScene: row?.last_scene ?? NEW_STORY.lastScene,
    completed: Boolean(row?.completed_at),
    points: row?.founder_points ?? 0,
    choices: Object.fromEntries(picks.map((p) => [p.choice_no, { first: p.first_pick, final: p.final_pick ?? p.first_pick, tries: p.tries }])),
    prompts: Object.fromEntries(answers.map((a) => [a.prompt_type, { option: a.picked_option ?? "", text: a.text ?? "", language: a.language }])),
  };
  return { story, exists: row !== null };
}

export const loadStory = async (db: StudentDb, studentId: string, chapter: number) => (await read(db, studentId, chapter)).story;

/**
 * Adds a save to the database. Safe to repeat. Returns whether the points or "completed" changed.
 * Throws if anything was refused; the phone then keeps its copy and tries again.
 */
export async function saveStory(db: StudentDb, studentId: string, chapter: Chapter, save: StorySave): Promise<{ changed: boolean }> {
  const n = chapter.chapter;
  const { story: before, exists } = await read(db, studentId, n);
  const after = mergeStory(chapter, before, save);

  // Choices first: the points in `progress` are worked out from them.
  for (const [no, pick] of Object.entries(after.choices)) {
    const old = before.choices[no];
    if (old && old.final === pick.final && old.tries === pick.tries) continue;
    const { data, error } = old
      ? await db.from("choices").update({ final_pick: pick.final, tries: pick.tries }).eq("student_id", studentId).eq("chapter", n).eq("choice_no", Number(no)).select("id")
      : await db.from("choices").insert({ student_id: studentId, chapter: n, choice_no: Number(no), first_pick: pick.first, final_pick: pick.final, tries: pick.tries }).select("id");
    must("save the choice", error ?? (data?.length ? null : { code: "NO_ROW", message: "the update was refused" }));
  }

  for (const type of Object.keys(after.prompts) as PromptType[]) {
    const answer = after.prompts[type];
    if (!answer || before.prompts[type]) continue;
    const { error } = await db
      .from("prompt_answers")
      .insert({ student_id: studentId, chapter: n, prompt_type: type, picked_option: answer.option || null, text: answer.text || null, language: answer.language })
      .select("id");
    must("save the answer", error);
  }

  const changed = after.points !== before.points || after.completed !== before.completed;
  if (exists && !changed && after.lastScene === before.lastScene) return { changed };
  const row = {
    last_scene: after.lastScene,
    founder_points: after.points,
    ...(after.completed && !before.completed ? { completed_at: new Date().toISOString() } : {}),
  };
  const { data, error } = exists
    ? await db.from("progress").update(row).eq("student_id", studentId).eq("chapter", n).select("id")
    : await db.from("progress").insert({ student_id: studentId, chapter: n, ...row }).select("id");
  must("save progress", error ?? (data?.length ? null : { code: "NO_ROW", message: "the update was refused" }));
  return { changed };
}

/** One saved answer, with the coach's reply if there is one already. */
export async function loadAnswerForCoach(db: StudentDb, studentId: string, chapter: number, type: PromptType) {
  const { data, error } = await db
    .from("prompt_answers")
    .select("id, text, picked_option, language, coach_replies(reply_text)")
    .eq("student_id", studentId)
    .eq("chapter", chapter)
    .eq("prompt_type", type)
    .maybeSingle();
  must("load the answer", error);
  if (!data) return null;
  const row = data as unknown as { id: string; text: string | null; picked_option: string | null; language: Answer["language"]; coach_replies: One<{ reply_text: string }> };
  return { id: row.id, text: row.text, option: row.picked_option ?? "", language: row.language, reply: one(row.coach_replies)?.reply_text ?? null };
}

/** The coach's replies in one chapter, to show when it is played again. */
export async function loadReplies(db: StudentDb, studentId: string, chapter: number): Promise<Partial<Record<PromptType, string>>> {
  const { data, error } = await db.from("prompt_answers").select("prompt_type, coach_replies(reply_text)").eq("student_id", studentId).eq("chapter", chapter);
  must("load the coach's replies", error);
  const rows = data as unknown as { prompt_type: PromptType; coach_replies: One<{ reply_text: string }> }[];
  return Object.fromEntries(rows.flatMap((r) => { const reply = one(r.coach_replies); return reply ? [[r.prompt_type, reply.reply_text]] : []; }));
}

export interface StoredChoice {
  chapter: number;
  choice_no: number;
  first_pick: string;
  final_pick: string | null;
  tries: number;
}

/** Every choice one student made. `db`: the student or their teacher. */
export async function listChoices(db: StudentDb, studentId: string): Promise<StoredChoice[]> {
  const { data, error } = await db.from("choices").select("chapter, choice_no, first_pick, final_pick, tries").eq("student_id", studentId);
  must("load the choices", error);
  return (data as StoredChoice[]).sort((a, b) => a.chapter - b.chapter || a.choice_no - b.choice_no);
}

export interface StoredAnswer {
  chapter: number;
  prompt_type: PromptType;
  picked_option: string | null;
  /** Their own words, exactly as written. */
  text: string | null;
  coach: { reply: string; blocked: boolean; checks: SafetyCheck[] } | null;
}

/** Everything one student answered, in the order of the story. `db`: the student or their teacher. */
export async function listAnswers(db: StudentDb, studentId: string): Promise<StoredAnswer[]> {
  const { data, error } = await db
    .from("prompt_answers")
    .select("chapter, prompt_type, picked_option, text, coach_replies(reply_text, was_blocked, check_fired)")
    .eq("student_id", studentId);
  must("load the answers", error);
  const order = (a: StoredAnswer) => a.chapter * 10 + PROMPT_TYPES.indexOf(a.prompt_type);
  type Row = Omit<StoredAnswer, "coach"> & { coach_replies: One<{ reply_text: string; was_blocked: boolean; check_fired: SafetyCheck[] }> };
  return (data as unknown as Row[])
    .map(({ coach_replies, ...answer }) => {
      const coach = one(coach_replies);
      return { ...answer, coach: coach && { reply: coach.reply_text, blocked: coach.was_blocked, checks: coach.check_fired } };
    })
    .sort((a, b) => order(a) - order(b));
}
