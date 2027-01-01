// GET /teacher/rooms/[id]/students/[studentId]/answers: what one student answered and what the coach
// replied, fetched when the teacher opens their panel. Runs as the teacher, under RLS: other
// teachers' students are a 404.
import { loadAnswers } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";
import { describeAnswers } from "@/lib/story/answers";

export async function GET(_request: Request, { params }: RouteContext<"/teacher/rooms/[id]/students/[studentId]/answers">) {
  const { id, studentId } = await params;
  const { db } = await requireTeacher(); // signed out: redirects to the sign-in page
  const stored = await loadAnswers(db, id, studentId);
  return Response.json(stored && (await describeAnswers(stored)), { status: stored ? 200 : 404, headers: { "cache-control": "private, no-store" } });
}
