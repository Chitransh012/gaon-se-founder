// GET /demo/students/[studentId]/answers: the same as the teacher's route, but for the demo room's made-up
// students only, and for everyone.
import type { DescribedWork } from "@/app/teacher/rooms/[id]/students/[studentId]/answers/route";
import { loadDemoWork } from "@/lib/demo/room";
import { describeAnswers, describeChoices } from "@/lib/story/answers";

export async function GET(_request: Request, { params }: RouteContext<"/demo/students/[studentId]/answers">) {
  const stored = await loadDemoWork((await params).studentId);
  const work: DescribedWork | null = stored && { answers: await describeAnswers(stored.answers), choices: await describeChoices(stored.choices) };
  return Response.json(work, { status: work ? 200 : 404, headers: { "cache-control": "private, no-store" } });
}
