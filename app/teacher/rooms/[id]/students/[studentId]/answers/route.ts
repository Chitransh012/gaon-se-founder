// GET /teacher/rooms/[id]/students/[studentId]/answers: what one student answered, fetched when
// the teacher opens their panel. Runs as the teacher, under RLS: other teachers' students are a 404.
import { getTranslations } from "next-intl/server";
import { loadAnswers } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";
import { loadChapter } from "@/lib/story/chapter-files";
import { pickLists, splitPicks } from "@/lib/story/format";

export interface StudentAnswer {
  chapter: number;
  question: string;
  /** The options they tapped, in the teacher's language. */
  picks: string[];
  /** Their own words, exactly as written. */
  text: string | null;
}

export async function GET(_request: Request, { params }: RouteContext<"/teacher/rooms/[id]/students/[studentId]/answers">) {
  const { id, studentId } = await params;
  const { db } = await requireTeacher(); // signed out: redirects to the sign-in page
  const stored = await loadAnswers(db, id, studentId);
  const headers = { "cache-control": "private, no-store" };
  if (!stored) return Response.json(null, { status: 404, headers });

  // The questions and options are story texts, which stay on the server.
  const text = (await getTranslations()) as unknown as (key: string) => string;
  const answers = await Promise.all(
    stored.map(async (a): Promise<StudentAnswer> => {
      const scene = (await loadChapter(a.chapter))?.scenes.find((s) => s.type === "prompt" && s.prompt.type === a.prompt_type);
      const prompt = scene?.type === "prompt" ? scene.prompt : null;
      const lists = prompt ? pickLists(prompt) : [];
      const picks = splitPicks(a.picked_option ?? "").map((pick, i) => {
        const option = lists[i]?.find((o) => o.id === pick);
        return option ? text(option.text) : pick;
      });
      return { chapter: a.chapter, question: prompt ? text(prompt.question) : "", picks, text: a.text };
    }),
  );
  return Response.json(answers, { headers });
}
