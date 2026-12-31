import { useTranslations } from "next-intl";
import type { LessonScene } from "@/lib/story/format";

/** "What real founders do": the chapter's lesson in a few short points. */
export function LessonCard({ scene, texts }: { scene: LessonScene; texts: Record<string, string> }) {
  const t = useTranslations("player");
  return (
    <section aria-labelledby="lesson" className="flex flex-col gap-4 rounded-card border border-teal/40 bg-surface px-4 py-5 shadow-glow-teal sm:px-6">
      <h2 id="lesson" className="text-xl font-bold text-teal">{t("lessonTitle")}</h2>
      <ol className="flex flex-col gap-4">
        {scene.points.map((point, i) => (
          <li key={point.text} className="flex items-start gap-3">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-cta text-lg font-bold text-ink">{i + 1}</span>
            <p className="pt-1 text-lg font-semibold">{texts[point.text]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
