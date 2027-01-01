// POST /api/quiz: the signed-in student's three answers, before or after the story. Scored here, never
// on the phone, and saved by the server: students have no permission to write quiz results.
import { generateText } from "@/lib/ai";
import { getStudent } from "@/lib/backend/student";
import { saveQuizResult } from "@/lib/coach/records";
import { parseAnswers, phaseOf } from "@/lib/quiz/quiz";
import { EARN_SYSTEM, scoreQuiz, VALID } from "@/lib/quiz/score";
import { loadQuizDone, quizIsOpen } from "@/lib/quiz/store";
import { listProgress } from "@/lib/story/store";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function POST(request: Request) {
  // JSON only, like /student/save: another website's form can't send that.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { reason: "notJson" });
  const body = (await request.json().catch(() => null)) as { studentId?: unknown; phase?: unknown; answers?: unknown } | null;
  const phase = phaseOf(body?.phase);
  const answers = parseAnswers(body?.answers);
  if (!phase || !answers) return answer(400, { reason: "badRequest" });

  const student = await getStudent();
  if (!student) return answer(401, { reason: "signedOut" });
  if (body?.studentId !== student.id) return answer(409, { reason: "otherStudent" }); // a shared phone
  if (student.room.status !== "open") return answer(423, { reason: "paused" });

  try {
    const [done, progress] = await Promise.all([loadQuizDone(student.db, student.id), listProgress(student.db, student.id)]);
    if (done[phase]) return answer(200, { saved: true }); // sent again after a lost reply: no second AI call
    if (!quizIsOpen(phase, done, progress)) return answer(403, { reason: "locked" });
    const scored = await scoreQuiz(answers, (prompt) => generateText(prompt, { countFor: student.id, system: EARN_SYSTEM, yesNoField: VALID }));
    // Numbers only, never the words.
    if (scored.answers.some((a) => a.correct === null)) console.info(JSON.stringify({ event: "quiz_needs_review", phase }));
    const saved = await saveQuizResult(student.id, phase, scored);
    // Sent twice at the same moment: the first one counts.
    if (!saved && !(await loadQuizDone(student.db, student.id))[phase]) return answer(503, { reason: "failed" });
    return answer(200, { saved: true });
  } catch (e) {
    console.error("quiz save failed", e instanceof Error ? e.message : e);
    return answer(503, { reason: "failed" });
  }
}
