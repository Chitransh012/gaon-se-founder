// POST /api/class-report: writes a new AI Class Report for one of the signed-in teacher's own rooms. The
// class is read as the teacher (RLS), the AI gets tags instead of nicknames (lib/report), and the server saves
// the report: nobody has permission to write class_reports.
import { getLocale, getTranslations } from "next-intl/server";
import { generateText } from "@/lib/ai";
import { getSession, dbAs } from "@/lib/backend/server";
import { readOwnProfile } from "@/lib/backend/teacher";
import { saveClassReport } from "@/lib/coach/records";
import { finishedChapters, loadClass } from "@/lib/report/class-data";
import { MIN_FINISHED, reportsPerTeacher } from "@/lib/report/limits";
import { REPORT_SHAPE, REPORT_SYSTEM, writeReport } from "@/lib/report/report";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function POST(request: Request) {
  // JSON only, like /api/plan: another website's form can't send that.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { reason: "notJson" });
  const body = (await request.json().catch(() => null)) as { roomId?: unknown } | null;

  try {
    const session = await getSession();
    if (!session?.user.emailVerified || !(await readOwnProfile(session.access_token))) return answer(401, { reason: "signedOut" });
    const students = await loadClass(dbAs(session.access_token), body?.roomId, session.user.id);
    if (!students) return answer(404, { reason: "gone" }); // no such room, or not hers
    if (students.filter(finishedChapters).length < MIN_FINISHED) return answer(200, { saved: false, reason: "notEnough" });

    const roomId = body!.roomId as string;
    const text = (await getTranslations()) as unknown as (key: string) => string;
    const result = await writeReport(students, await getLocale(), text, (prompt) => generateText(prompt, { countFor: { room: roomId, teacherLimit: reportsPerTeacher(session.user.email) }, system: REPORT_SYSTEM, shape: REPORT_SHAPE }));
    // Numbers only, never the words.
    console.info(JSON.stringify({ event: "class_report", students: students.length, result: result.ok ? "ok" : result.why }));
    if (!result.ok) return answer(result.reason === "failed" ? 503 : 429, { reason: result.reason });
    return (await saveClassReport(roomId, result.report)) ? answer(200, { saved: true }) : answer(503, { reason: "failed" });
  } catch (e) {
    console.error("class report failed", e instanceof Error ? e.message : e);
    return answer(503, { reason: "failed" });
  }
}
