import { BookOpen, CircleCheck, Flag, Lock, Play, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PlaceholderNote } from "@/components/auth-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOpenRoom } from "@/lib/backend/student";
import { CHAPTER_KEYS } from "@/lib/chapters";
import { cn } from "@/lib/cn";

// Sample progress until real data arrives: 1-3 done, 4 current, 5 locked.
const SAMPLE = [
  { state: "done", points: 50 },
  { state: "done", points: 70 },
  { state: "done", points: 80 },
  { state: "current", points: 0 },
  { state: "locked", points: 0 },
] as const;

export default async function StudentMapPage() {
  await requireOpenRoom();
  const t = await getTranslations("map");
  const tc = await getTranslations("chapters");
  const tch = await getTranslations("chapter");
  const ts = await getTranslations("sample");

  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>

      {/* Journey: top = finish, bottom = start, like the mockup's winding path. */}
      <ol className="flex flex-col-reverse gap-3">
        <li className="flex min-h-tap items-center gap-3 rounded-control border border-success/30 bg-success-tint px-4 py-3 text-success">
          <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{t("start")}</span>
        </li>
        {CHAPTER_KEYS.map((key, i) => {
          const s = SAMPLE[i];
          const n = i + 1;
          return (
            <li key={key}>
              <Card glow={s.state === "current" ? "teal" : "none"} className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", s.state === "locked" && "opacity-70")}>
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-text-subtle">{tch("title", { n })}</p>
                  <h2 className="text-lg font-semibold">{tc(key)}</h2>
                  {s.state === "done" && (
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="success">{t("completed")}</Badge>
                      <Badge tone="warning" icon={false}>{t("earned", { points: s.points })}</Badge>
                    </div>
                  )}
                  {s.state === "locked" && <Badge tone="neutral" icon={<Lock className="size-4" aria-hidden="true" />}>{t("locked", { n: n - 1 })}</Badge>}
                </div>
                {s.state === "current" && (
                  <ButtonLink href={`/student/chapter/${n}`} variant="primary" size="lg" icon={<Play className="size-5" aria-hidden="true" />}>
                    {t("playNow")}
                  </ButtonLink>
                )}
                {s.state === "done" && (
                  <ButtonLink href={`/student/chapter/${n}`}>{tch("title", { n })}</ButtonLink>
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

      {/* Founder plan summary */}
      <Card className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Flag className="size-5 text-coral-soft" aria-hidden="true" />
          {t("planTitle")}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <div><dt className="text-sm text-text-subtle">{t("problem")}</dt><dd>{ts("planProblem")}</dd></div>
          <div><dt className="text-sm text-text-subtle">{t("customer")}</dt><dd>{ts("planCustomer")}</dd></div>
          <div><dt className="text-sm text-text-subtle">{t("nextStep")}</dt><dd>{ts("planNextStep")}</dd></div>
        </dl>
        <ButtonLink href="/student/notebook" variant="teal" icon={<BookOpen className="size-5" aria-hidden="true" />}>
          {t("viewNotebook")}
        </ButtonLink>
      </Card>
      <PlaceholderNote />
    </>
  );
}
