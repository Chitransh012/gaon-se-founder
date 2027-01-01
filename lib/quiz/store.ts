// Which quizzes a student has done, and which one is open. `db` is always the client that runs AS the
// signed-in student, so row-level security applies. Students can only read their results: the server
// saves them (saveQuizResult in lib/coach/records.ts).
import "server-only";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { openChapter } from "@/lib/story/progress";
import type { ChapterProgress } from "@/lib/story/store";
import type { Phase, QuizAnswers } from "./quiz";
import type { ScoredAnswer } from "./score";

type StudentDb = ReturnType<typeof createClient>;
export type QuizDone = Record<Phase, boolean>;

/** Which quizzes this student has finished. */
export async function loadQuizDone(db: StudentDb, studentId: string): Promise<QuizDone> {
  const { data, error } = await db.from("quiz_results").select("phase").eq("student_id", studentId);
  if (error) throw new Error(`Could not load the quizzes: ${error.code} ${error.message}`);
  const phases = (data as { phase: Phase }[]).map((row) => row.phase);
  return { before: phases.includes("before"), after: phases.includes("after") };
}

export interface QuizTaken {
  answers: Partial<QuizAnswers>;
  takenAt: string;
}

/** What the student answered, for their notebook. Which ones were right stays on the server. */
export async function loadQuizAnswers(db: StudentDb, studentId: string): Promise<Partial<Record<Phase, QuizTaken>>> {
  const { data, error } = await db.from("quiz_results").select("phase, answers, created_at").eq("student_id", studentId);
  if (error) throw new Error(`Could not load the quiz answers: ${error.code} ${error.message}`);
  const rows = data as { phase: Phase; answers: ScoredAnswer[]; created_at: string }[];
  return Object.fromEntries(rows.map((row) => [row.phase, { answers: Object.fromEntries(row.answers.map((a) => [a.question, a.answer])), takenAt: row.created_at }]));
}

/** The before-quiz comes first, for everyone. The after-quiz opens when it and all chapters are done. */
export const quizIsOpen = (phase: Phase, done: QuizDone, progress: ChapterProgress[]) =>
  !done[phase] && (phase === "before" || (done.before && openChapter(progress.filter((c) => c.completed).map((c) => c.chapter)) > CHAPTER_COUNT));
