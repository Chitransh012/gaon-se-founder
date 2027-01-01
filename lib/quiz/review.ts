// The teacher marks a quiz answer that the AI couldn't check.
import "server-only";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { saveQuizMark } from "@/lib/coach/records";
import { isUuid } from "@/lib/uuid";
import { isForTeacher, scoreOf } from "./analysis";
import { phaseOf } from "./quiz";
import type { ScoredAnswer } from "./score";

/**
 * `db` runs as the teacher, so row-level security only finds quizzes of her own students. False: not
 * hers, gone, or an answer that isn't hers to mark (scored by code or the AI).
 */
export async function markQuizAnswer(db: ReturnType<typeof createClient>, roomId: string, studentId: string, phase: string, question: string, correct: boolean): Promise<boolean> {
  if (!isUuid(roomId) || !isUuid(studentId) || !phaseOf(phase) || typeof correct !== "boolean") return false;
  const { data: student, error: notFound } = await db.from("students").select("id").eq("id", studentId).eq("room_id", roomId).maybeSingle();
  if (notFound) throw new Error(`Could not load the student: ${notFound.code} ${notFound.message}`);
  if (!student) return false;
  const { data, error } = await db.from("quiz_results").select("id, answers").eq("student_id", studentId).eq("phase", phase).maybeSingle();
  if (error) throw new Error(`Could not load the quiz: ${error.code} ${error.message}`);
  const row = data as { id: string; answers: ScoredAnswer[] } | null;
  if (!row?.answers.some((a) => a.question === question && isForTeacher(a))) return false;
  const answers = row.answers.map((a) => (a.question === question ? { ...a, correct, markedBy: "teacher" as const } : a));
  return saveQuizMark(row.id, { answers, score: scoreOf(answers) });
}
