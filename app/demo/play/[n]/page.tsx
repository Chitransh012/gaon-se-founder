// A chapter to try: the real story player, with nothing saved and no AI. The coach shows a saved reply
// from the sample class, in the language of the page.
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ScenePlayer } from "@/components/story/scene-player";
import { ButtonLink } from "@/components/ui/button";
import { chapterKeyFromParam } from "@/lib/chapters";
import { sampleCoach } from "@/lib/demo/sample-class";
import { loadChapter } from "@/lib/story/chapter-files";
import { playerTexts } from "@/lib/story/player-texts";
import { NEW_STORY } from "@/lib/story/progress";

export default async function DemoChapterPage({ params }: PageProps<"/demo/play/[n]">) {
  const { n: param } = await params;
  const key = chapterKeyFromParam(param); // only 1..5 exist
  const chapter = key && (await loadChapter(Number(param)));
  if (!chapter) notFound();
  const n = chapter.chapter;
  const t = await getTranslations("chapter");
  const tc = await getTranslations("chapters");
  const td = await getTranslations("demo");
  return (
    <>
      <div className="-my-2 flex flex-wrap items-center gap-x-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-sm font-semibold text-teal">{t("title", { n })}</p>
          <h1 className="text-lg font-bold sm:text-3xl">{tc(key)}</h1>
        </div>
        <ButtonLink href="/demo/play" variant="ghost" className="-mr-3 px-3!" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>{td("allChapters")}</ButtonLink>
      </div>
      <ScenePlayer studentId="demo" chapter={chapter} {...await playerTexts(chapter)} saved={NEW_STORY} replies={{}} demo={{ coach: sampleCoach(await getLocale(), n) }} />
    </>
  );
}
