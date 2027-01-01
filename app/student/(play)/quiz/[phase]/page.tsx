import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import voices from "@/content/audio.json";
import { requireOpenRoom } from "@/lib/backend/student";
import { phaseOf, quizLines } from "@/lib/quiz/quiz";
import { loadQuizDone, quizIsOpen } from "@/lib/quiz/store";
import { listProgress } from "@/lib/story/store";

/** The same three questions before Chapter 1 and after Chapter 5. Each is answered once. */
export default async function QuizPage({ params }: PageProps<"/student/quiz/[phase]">) {
  const student = await requireOpenRoom();
  const phase = phaseOf((await params).phase);
  if (!phase) notFound();
  const [done, progress] = await Promise.all([loadQuizDone(student.db, student.id), listProgress(student.db, student.id)]);
  if (!quizIsOpen(phase, done, progress)) redirect("/student/map");

  const text = (await getTranslations()) as unknown as (key: string) => string;
  return (
    <QuizPlayer
      studentId={student.id}
      phase={phase}
      texts={Object.fromEntries(quizLines.map((l) => [l.text, text(l.text)]))}
      voices={((voices as Record<string, string[]>)[await getLocale()] ?? []).filter((name) => name.startsWith("quiz-"))}
    />
  );
}
