import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { LessonScene } from "@/lib/story/format";
import { Spoken } from "./spoken";

/** "What real founders do": the chapter's lesson in a few short points. `listen`: the button that reads them again. */
export function LessonCard({ scene, texts, listen }: { scene: LessonScene; texts: Record<string, string>; listen: ReactNode }) {
  const t = useTranslations("player");
  return (
    <section aria-labelledby="lesson" className="flex flex-col gap-4 rounded-card border border-teal/40 bg-surface px-4 py-5 shadow-glow-teal sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 id="lesson" className="text-xl font-bold text-teal">{t("lessonTitle")}</h2>
        {listen}
      </div>
      <ol className="flex flex-col gap-4">
        {scene.points.map((point, i) => (
          <li key={point.text} className="flex items-start gap-3">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-cta text-lg font-bold text-ink">{i + 1}</span>
            <p className="pt-1 text-lg font-semibold"><Spoken text={texts[point.text]} audio={point.audio} /></p>
          </li>
        ))}
      </ol>
    </section>
  );
}
