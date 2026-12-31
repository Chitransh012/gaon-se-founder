import { BookOpen, Flag, Footprints, Lock, Play, RotateCcw, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOpenRoom } from "@/lib/backend/student";
import { CHAPTER_KEYS } from "@/lib/chapters";
import { cn } from "@/lib/cn";
import { hasStory } from "@/lib/story/chapter-files";
import { openChapter } from "@/lib/story/progress";
import { listProgress } from "@/lib/story/store";

export default async function StudentMapPage() {
  const student = await requireOpenRoom();
  const progress = await listProgress(student.db, student.id);
  const current = openChapter(progress.filter((c) => c.completed).map((c) => c.chapter));
  const t = await getTranslations("map");
  const tc = await getTranslations("chapters");
  const tch = await getTranslations("chapter");

  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>

      {/* Journey: top = finish, bottom = start, like the mockup's winding path. */}
      <ol className="flex flex-col-reverse gap-3">
        <li className="flex min-h-tap items-center gap-3 rounded-control border border-border bg-surface px-4 py-3 text-teal">
          <Footprints className="size-5 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{t("start")}</span>
        </li>
        {CHAPTER_KEYS.map((key, i) => {
          const n = i + 1;
          const row = progress.find((c) => c.chapter === n);
          const done = row?.completed ?? false;
          const locked = n > current;
          const icon = "size-5";
          return (
            <li key={key}>
              <Card glow={n === current ? "teal" : "none"} className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", locked && "opacity-70")}>
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-text-subtle">{tch("title", { n })}</p>
                  <h2 className="text-lg font-semibold">{tc(key)}</h2>
                  <div className="flex flex-wrap gap-2 empty:hidden">
                    {done && <Badge tone="success">{t("completed")}</Badge>}
                    {row && (done || row.points > 0) && <Badge tone="warning" icon={false}>{t("earned", { points: row.points })}</Badge>}
                    {locked && <Badge tone="neutral" icon={<Lock className="size-4" aria-hidden="true" />}>{t("locked", { n: n - 1 })}</Badge>}
                    {n === current && !hasStory(n) && <Badge tone="neutral" icon={false}>{t("soon")}</Badge>}
                  </div>
                </div>
                {n === current && hasStory(n) && (
                  <ButtonLink href={`/student/chapter/${n}`} variant="primary" size="lg" icon={<Play className={icon} aria-hidden="true" />}>
                    {t(row ? "continue" : "playNow")}
                  </ButtonLink>
                )}
                {done && hasStory(n) && (
                  <ButtonLink href={`/student/chapter/${n}`} icon={<RotateCcw className={icon} aria-hidden="true" />}>{t("again")}</ButtonLink>
                )}
              </Card>
            </li>
          );
        })}
        <li id="finish" className="flex min-h-tap items-center gap-3 rounded-control border border-border bg-surface px-4 py-3 text-text-muted">
          <Trophy className="size-5 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{t("finish")}</span>
          <Lock className="ml-auto size-4 shrink-0" aria-hidden="true" />
        </li>
      </ol>

      <Card className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Flag className="size-5 text-coral-soft" aria-hidden="true" />
          {t("planTitle")}
        </h2>
        <p className="text-text-muted">{t("planText")}</p>
        <ButtonLink href="/student/notebook" variant="teal" icon={<BookOpen className="size-5" aria-hidden="true" />}>
          {t("viewNotebook")}
        </ButtonLink>
      </Card>
    </>
  );
}
