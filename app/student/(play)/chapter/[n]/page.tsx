import { ArrowLeft, PenLine } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ScenePlayer } from "@/components/story/scene-player";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import voices from "@/content/audio.json";
import { requireOpenRoom } from "@/lib/backend/student";
import { chapterKeyFromParam } from "@/lib/chapters";
import { loadQuizDone } from "@/lib/quiz/store";
import { loadChapter } from "@/lib/story/chapter-files";
import { hasStage, textKeys } from "@/lib/story/format";
import { openChapter } from "@/lib/story/progress";
import { listProgress, loadReplies, loadStory } from "@/lib/story/store";

export default async function ChapterPage({ params }: PageProps<"/student/chapter/[n]">) {
  const student = await requireOpenRoom();
  const { n: param } = await params;
  const key = chapterKeyFromParam(param); // only 1..5 exist
  if (!key) notFound();
  const n = Number(param);

  const [quiz, progress, saved, replies, chapter] = await Promise.all([loadQuizDone(student.db, student.id), listProgress(student.db, student.id), loadStory(student.db, student.id, n), loadReplies(student.db, student.id, n), loadChapter(n)]);
  // Everyone answers the before-quiz once, also students who started before it existed.
  if (!quiz.before) redirect("/student/quiz/before");
  // Chapters open one by one.
  if (n > openChapter(progress.filter((c) => c.completed).map((c) => c.chapter))) redirect("/student/map");

  const t = await getTranslations("chapter");
  const tc = await getTranslations("chapters");
  const heading = (
    // One line on phones: the story needs the height.
    <div className="-my-2 flex flex-wrap items-baseline gap-x-3 sm:my-0 sm:flex-col">
      <p className="text-sm font-semibold text-teal">{t("title", { n })}</p>
      <h1 className="text-lg font-bold sm:text-3xl">{tc(key)}</h1>
    </div>
  );

  if (!chapter) {
    return (
      <>
        {heading}
        <EmptyState
          icon={<PenLine className="size-7" aria-hidden="true" />}
          title={t("storyTitle")}
          description={t("storyText")}
          action={
            <ButtonLink href="/student/map" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
              {t("backToMap")}
            </ButtonLink>
          }
        />
      </>
    );
  }

  // The keys come from the chapter file; npm test checks that they all exist in both languages.
  const text = (await getTranslations()) as unknown as (key: string) => string;
  const cast = [...new Set(chapter.scenes.filter(hasStage).flatMap((s) => s.characters.map((c) => c.id)))];
  return (
    <>
      {heading}
      <ScenePlayer
        studentId={student.id}
        chapter={chapter}
        texts={Object.fromEntries(textKeys(chapter).map((k) => [k, text(k)]))}
        names={Object.fromEntries(cast.map((id) => [id, text(`story.cast.${id}`)]))}
        voices={((voices as Record<string, string[]>)[await getLocale()] ?? []).filter((name) => name.startsWith(`ch${n}-`))}
        saved={saved}
        replies={replies}
      />
    </>
  );
}
