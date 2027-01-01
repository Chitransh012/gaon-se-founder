// The six jobs that need the server's admin client (service_role): counting AI calls, storing a coach
// reply, storing a quiz score, storing a teacher's mark on a quiz answer, storing a founder plan and
// storing a class report. Students and teachers must not be able to do any of them by themselves.
// Nothing else belongs in this file; reading the student, the room and the answers runs as the
// signed-in student or teacher, under RLS.
import "server-only";
import { serviceRole } from "@/lib/backend/service-role";
import type { MissionId } from "@/lib/ending/plan";
import type { StoredPlan } from "@/lib/ending/store";
import type { Phase } from "@/lib/quiz/quiz";
import type { ScoredQuiz } from "@/lib/quiz/score";
import type { ClassReport } from "@/lib/report/report";
import type { SafetyCheck } from "@/lib/safety";

/** Coach calls for one student in one day (a day in India). */
export const STUDENT_DAILY_LIMIT = 15;
/** AI calls of the whole app in one day (Pacific time). Google's free tier allows about 500. */
export const APP_DAILY_LIMIT = 450;

/** New class reports for one room in one day (a day in India). */
export const ROOM_DAILY_REPORTS = 10;

export type Claim = "ok" | "student_limit" | "room_limit" | "teacher_limit" | "daily_limit";

/** Counts one AI call, if the limits allow it. Anything but "ok": don't call the AI. Null: for the whole app only. */
export async function claimAiCall(studentId: string | null): Promise<Claim> {
  const { data, error } = await serviceRole().db.rpc("claim_ai_call", {
    p_student: studentId,
    p_student_limit: STUDENT_DAILY_LIMIT,
    p_daily_limit: APP_DAILY_LIMIT,
  });
  if (error) throw new Error(`Could not count the AI call: ${error.code}`);
  return data as Claim;
}

/**
 * Counts the AI call for one class report: for the room, and for the whole app like every other call.
 * `teacherLimit`: also for the room's teacher, all rooms together (the demo teacher). Null: no such limit.
 */
export async function claimReportCall(roomId: string, teacherLimit: number | null): Promise<Claim> {
  const { data, error } = await serviceRole().db.rpc("claim_class_report", { p_room: roomId, p_room_limit: ROOM_DAILY_REPORTS, p_daily_limit: APP_DAILY_LIMIT, p_teacher_limit: teacherLimit });
  if (error) throw new Error(`Could not count the class report: ${error.code}`);
  return data as Claim;
}

/** `answerId` must come from a read AS the student, so it is always their own answer. */
export async function saveCoachReply(answerId: string, reply: { text: string; blocked: boolean; checks: SafetyCheck[] }): Promise<boolean> {
  const { error } = await serviceRole().db
    .from("coach_replies")
    .insert({ answer_id: answerId, reply_text: reply.text, was_blocked: reply.blocked, check_fired: reply.checks })
    .select("id");
  if (error) console.error("[coach] reply not stored:", error.code);
  return !error;
}

/**
 * Saves a quiz that lib/quiz/score.ts has scored. `studentId` must be the signed-in student
 * (getStudent()), and the caller must have checked that the room and the quiz are open: RLS doesn't
 * check here. False: not saved, perhaps because this phase was saved before (one row per phase).
 */
export async function saveQuizResult(studentId: string, phase: Phase, { answers, score }: ScoredQuiz): Promise<boolean> {
  const { error } = await serviceRole().db.from("quiz_results").insert({ student_id: studentId, phase, answers, score }).select("id");
  if (error) console.error("[quiz] result not stored:", error.code);
  return !error;
}

/**
 * Saves a quiz with the teacher's mark in it. `quizId` must come from a read AS the teacher, so it is always
 * a quiz of her own student (lib/quiz/review.ts): RLS doesn't check here.
 */
export async function saveQuizMark(quizId: string, { answers, score }: ScoredQuiz): Promise<boolean> {
  const { data, error } = await serviceRole().db.from("quiz_results").update({ answers, score }).eq("id", quizId).select("id");
  if (error) console.error("[quiz] mark not stored:", error.code);
  return !error && data?.length === 1;
}

/** Saves a class report. The caller must have checked that the signed-in teacher owns the room. */
export async function saveClassReport(roomId: string, report: ClassReport): Promise<boolean> {
  const { error } = await serviceRole().db.from("class_reports").insert({ room_id: roomId, report }).select("id");
  if (error) console.error("[report] not stored:", error.code);
  return !error;
}

/**
 * Saves a founder plan that the server made from the student's own answers. `studentId` must be the
 * signed-in student (getStudent()), and the caller must have checked that the room is open and the
 * final quiz is done. False: not saved, perhaps because there is one already (one per student).
 */
export async function saveFounderPlan(studentId: string, plan: StoredPlan, missions: MissionId[]): Promise<boolean> {
  const { error } = await serviceRole().db.from("founder_plans").insert({ student_id: studentId, plan, missions, completed_at: new Date().toISOString() }).select("id");
  if (error) console.error("[plan] not stored:", error.code);
  return !error;
}
