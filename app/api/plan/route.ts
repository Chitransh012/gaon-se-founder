// POST /api/plan: makes the signed-in student's founder plan, once, after the final quiz. The phone only
// asks for it: the answers come from the database, read as the student, and the server saves the plan
// (students have no permission to write founder_plans).
import { getLocale } from "next-intl/server";
import { generateText } from "@/lib/ai";
import { getStudent } from "@/lib/backend/student";
import { saveFounderPlan } from "@/lib/coach/records";
import { buildPlan, pickMissions } from "@/lib/ending/plan";
import { loadPlan } from "@/lib/ending/store";
import { SUMMARY_SYSTEM, writeSummary } from "@/lib/ending/summary";
import { loadQuizDone } from "@/lib/quiz/store";
import { listAnswers } from "@/lib/story/store";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function POST(request: Request) {
  // JSON only, like /student/save: another website's form can't send that.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { reason: "notJson" });
  const body = (await request.json().catch(() => null)) as { studentId?: unknown } | null;

  const student = await getStudent();
  if (!student) return answer(401, { reason: "signedOut" });
  if (body?.studentId !== student.id) return answer(409, { reason: "otherStudent" }); // a shared phone
  if (student.room.status !== "open") return answer(423, { reason: "paused" });

  try {
    if (await loadPlan(student)) return answer(200, { saved: true }); // asked again after a lost reply: no second AI call
    // The final quiz opens only after all five chapters.
    if (!(await loadQuizDone(student.db, student.id)).after) return answer(403, { reason: "locked" });
    const plan = buildPlan(await listAnswers(student.db, student.id));
    const summary = await writeSummary(plan, await getLocale(), (prompt) => generateText(prompt, { countFor: student.id, system: SUMMARY_SYSTEM }));
    // Never the words.
    console.info(JSON.stringify({ event: "plan_made", summary: summary.lines ? "ai" : "fixed", checks: summary.checks }));
    const saved = await saveFounderPlan(student.id, { ...plan, summary }, pickMissions(plan));
    // Asked twice at the same moment: the first one counts.
    if (!saved && !(await loadPlan(student))) return answer(503, { reason: "failed" });
    return answer(200, { saved: true });
  } catch (e) {
    console.error("plan failed", e instanceof Error ? e.message : e);
    return answer(503, { reason: "failed" });
  }
}
