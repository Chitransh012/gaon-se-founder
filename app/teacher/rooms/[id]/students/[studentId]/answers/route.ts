// GET /teacher/rooms/[id]/students/[studentId]/answers: what one student chose and answered, and what the
// coach replied, fetched when the teacher opens their panel. Runs as the teacher, under RLS: other
// teachers' students are a 404.
import { loadWork } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";
import { describeAnswers, describeChoices, type StudentAnswer, type StudentChoice } from "@/lib/story/answers";

export interface DescribedWork {
  answers: StudentAnswer[];
  choices: StudentChoice[];
}

export async function GET(_request: Request, { params }: RouteContext<"/teacher/rooms/[id]/students/[studentId]/answers">) {
  const { id, studentId } = await params;
  const { db } = await requireTeacher(); // signed out: redirects to the sign-in page
  const stored = await loadWork(db, id, studentId);
  const work: DescribedWork | null = stored && { answers: await describeAnswers(stored.answers), choices: await describeChoices(stored.choices) };
  return Response.json(work, { status: work ? 200 : 404, headers: { "cache-control": "private, no-store" } });
}
