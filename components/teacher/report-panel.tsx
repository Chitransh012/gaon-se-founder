// The glowing AI Class Report panel: beside the student list (short), and alone (`wide`) in its own tab.
import { ChartColumn, CircleHelp, HeartHandshake, RefreshCw, Sparkles, Star, Target, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { Button } from "@/components/ui/button";
import type { RoomDetail } from "@/lib/backend/rooms";
import { cn } from "@/lib/cn";
import type { QuizAnalysis } from "@/lib/quiz/analysis";

const PARTS = {
  progress: [TrendingUp, "text-teal"],
  themes: [Target, "text-coral-soft"],
  highlights: [Star, "text-amber"],
  encourage: [HeartHandshake, "text-pink"],
  confusion: [CircleHelp, "text-violet"],
  activity: [Zap, "text-teal"],
  scores: [ChartColumn, "text-indigo"],
} as const satisfies Record<string, readonly [LucideIcon, string]>;
type Part = keyof typeof PARTS;

const PROBLEMS = ["notEnough", "roomLimit", "demoLimit", "dailyLimit", "offline", "failed"] as const;
type Problem = (typeof PROBLEMS)[number];

/** Asks the server for a new report. Kept above the tabs, so switching tabs doesn't lose the waiting. */
export function useClassReport(roomId: string, refresh: () => Promise<void>) {
  const router = useRouter();
  const [writing, setWriting] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const busy = useRef(false);
  async function write() {
    if (busy.current) return;
    busy.current = true;
    setWriting(true);
    setProblem(null);
    try {
      const answer = await fetch("/api/class-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomId }),
        signal: AbortSignal.timeout(58_000),
      });
      const { saved, reason } = (await answer.json().catch(() => ({}))) as { saved?: boolean; reason?: string };
      if (answer.status === 401) return router.replace("/teacher/login");
      if (answer.status === 404) return router.replace("/teacher/rooms");
      if (saved) await refresh();
      else setProblem(PROBLEMS.find((p) => p === reason) ?? "failed");
    } catch (e) {
      setProblem(e instanceof TypeError || !navigator.onLine ? "offline" : "failed");
    } finally {
      busy.current = false;
      setWriting(false);
    }
  }
  return { writing, problem, write: () => void write() };
}

export function ReportPanel({
  room,
  quiz,
  enough,
  readOnly,
  disabled,
  state: { writing, problem, write },
  onOpen,
  wide = false,
}: {
  room: RoomDetail;
  quiz: QuizAnalysis;
  /** Have enough students finished a chapter? The server checks it too. */
  enough: boolean;
  /** On /demo: shows the saved report, never asks the AI. */
  readOnly: boolean;
  disabled: boolean;
  state: ReturnType<typeof useClassReport>;
  /** Opens the report's own tab. */
  onOpen: () => void;
  wide?: boolean;
}) {
  const t = useTranslations("room.report");
  const format = useFormatter();
  const locale = useLocale();
  const { report } = room;
  const button = enough && !readOnly && (
    <Button
      variant={report ? "secondary" : "primary"}
      onClick={write}
      disabled={disabled}
      loading={writing}
      loadingLabel={t("writing")}
      icon={report ? <RefreshCw className="size-5" aria-hidden="true" /> : <Sparkles className="size-5" aria-hidden="true" />}
      className={cn(!wide && "w-full", wide && "max-sm:w-full")}
    >
      {t(report ? "refresh" : "summarise")}
    </Button>
  );
  const messages = (
    <>
      {problem && <FormAlert>{t(`problems.${problem}`)}</FormAlert>}
      {writing && <p role="status" className="text-sm text-text-muted">{t("wait")}</p>}
    </>
  );
  return (
    <section aria-labelledby="report" className="overflow-hidden rounded-card frame-ai">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-violet/30 bg-linear-to-r from-teal/25 via-violet/25 to-coral/25 px-4 py-3">
        <h2 id="report" className="text-lg font-semibold">{t("title")}</h2>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ai">
          <Sparkles className="size-4" aria-hidden="true" />
          {t(report?.sample ? "sample" : "by")}
        </span>
      </div>
      {!report ? (
        <div className={cn("flex flex-col gap-5 p-4", wide && "md:grid md:grid-cols-2 md:items-center md:gap-10 md:p-8")}>
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-linear-to-br from-violet/40 to-coral/25 text-ai ring-8 ring-white/4">
              <Sparkles className="size-8" aria-hidden="true" />
            </span>
            <h3 className="mt-1 text-lg font-semibold">{t(enough ? "emptyTitle" : "notEnoughTitle")}</h3>
            <p className="max-w-sm text-text-muted">{t(enough ? "emptyText" : "problems.notEnough")}</p>
            {button}
            {messages}
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-text-muted">{t("inside")}</h3>
            <ul className="divide-y divide-border rounded-control border border-border bg-bg/50">
              {(Object.keys(PARTS) as Part[]).map((part) => {
                const [Icon, tone] = PARTS[part];
                return (
                  <li key={part} className="flex items-center gap-3 px-3 py-2.5">
                    <Icon className={cn("size-5 shrink-0", tone)} aria-hidden="true" />
                    {t(part)}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : (
        <div className={cn("flex flex-col gap-5 p-4", wide && "md:p-6")}>
          {wide && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-text-muted">
                {/* The server and the browser may put a different kind of space before AM/PM. */}
                <p suppressHydrationWarning>{t("writtenAt", { time: format.dateTime(new Date(report.generatedAt), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) })}</p>
                {report.locale !== locale && <p>{t("otherLanguage")}</p>}
              </div>
              {button}
            </div>
          )}
          {wide && messages}
          {/* The report keeps the language it was written in. */}
          <div lang={report.locale} className={cn("flex flex-col gap-5", wide && "lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-7")}>
            <Section part="progress" className={cn(wide && "lg:col-span-2")}>
              <p className={cn(wide && "max-w-prose text-lg")}>{report.progress}</p>
            </Section>
            <Section part="themes">
              <ol className="flex flex-col gap-2.5">
                {report.themes.map((theme, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-coral/20 text-sm font-bold text-coral-soft tabular-nums" aria-hidden="true">{i + 1}</span>
                    <span className="flex min-w-0 flex-col">
                      <span className="font-semibold">{theme.title}</span>
                      {wide && theme.text && <span className="text-text-muted">{theme.text}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </Section>
            {wide && (
              <>
                <Section part="highlights"><Lines items={report.highlights} tone="border-amber" /></Section>
                <Section part="encourage">
                  {report.encourage.length ? (
                    <ul className="flex flex-col gap-3">
                      {report.encourage.map((s) => (
                        <li key={s.name} className="border-l-2 border-pink pl-3">
                          <p className="font-semibold wrap-anywhere">{s.name}</p>
                          <p className="text-text-muted">{s.text || t("encourageFixed")}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-text-muted">{t("encourageNone")}</p>
                  )}
                </Section>
                <Section part="confusion">{report.confusion.length ? <Lines items={report.confusion} tone="border-violet" /> : <p className="text-text-muted">{t("confusionNone")}</p>}</Section>
                <Section part="activity" className="rounded-card border border-teal/40 bg-info-tint p-4 lg:col-span-2">
                  {report.activity.title && <p className="font-semibold">{report.activity.title}</p>}
                  <p className="max-w-prose">{report.activity.text}</p>
                </Section>
              </>
            )}
          </div>
          {wide ? (
            <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm text-text-muted">
              {quiz.before !== null && quiz.after !== null && (
                <p className="flex items-center gap-2 text-base text-text">
                  <ChartColumn className="size-5 shrink-0 text-indigo" aria-hidden="true" />
                  {t("scoresLine", { before: format.number(quiz.before, { maximumFractionDigits: 1 }), after: format.number(quiz.after, { maximumFractionDigits: 1 }) })}
                </p>
              )}
              <p>{t("check")}</p>
            </div>
          ) : (
            <Button variant="teal" onClick={onOpen} icon={<Sparkles className="size-5" aria-hidden="true" />}>{t("open")}</Button>
          )}
        </div>
      )}
    </section>
  );
}

function Section({ part, className, children }: { part: Part; className?: string; children: ReactNode }) {
  const t = useTranslations("room.report");
  const locale = useLocale();
  const [Icon, tone] = PARTS[part];
  return (
    <section className={cn("flex flex-col gap-2.5", className)}>
      <h3 lang={locale} className="flex items-center gap-2 font-semibold">
        <Icon className={cn("size-5 shrink-0", tone)} aria-hidden="true" />
        {t(part)}
      </h3>
      {children}
    </section>
  );
}

const Lines = ({ items, tone }: { items: string[]; tone: string }) => (
  <ul className="flex flex-col gap-3">
    {items.map((item, i) => <li key={i} className={cn("border-l-2 pl-3 wrap-anywhere", tone)}>{item}</li>)}
  </ul>
);
