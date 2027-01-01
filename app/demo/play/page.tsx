import { ArrowLeft, Play } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { CHAPTER_KEYS } from "@/lib/chapters";

export default function DemoPlayPage() {
  const t = useTranslations("demo");
  const tc = useTranslations("chapters");
  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("pickTitle")}</h1>
        <p className="text-text-muted">{t("pickText")}</p>
      </div>
      <ol className="flex flex-col gap-3">
        {CHAPTER_KEYS.map((key, i) => (
          <li key={key}>
            <CalmLink
              href={`/demo/play/${i + 1}`}
              aria-label={t("playChapter", { n: i + 1, name: tc(key) })}
              className="flex min-h-16 items-center gap-4 rounded-card border border-border bg-surface px-4 py-3 shadow-card transition-colors duration-150 hover:border-teal hover:bg-surface-2"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-lg font-bold text-ink tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 text-lg font-semibold">{tc(key)}</span>
              <Play className="size-6 shrink-0 text-teal" aria-hidden="true" />
            </CalmLink>
          </li>
        ))}
      </ol>
      <ButtonLink href="/demo" variant="ghost" className="self-start" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>{t("back")}</ButtonLink>
    </>
  );
}
