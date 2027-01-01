// Quiz Analysis: before and after for the whole class, and the answers that wait for the teacher.
import { Check, CircleHelp, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { StudentAvatar } from "@/components/student/pictures";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { QuizAnalysis, ReviewItem } from "@/lib/quiz/analysis";
import { PHASES, QUESTIONS, type Phase } from "@/lib/quiz/quiz";

const FILL: Record<Phase, string> = { before: "bg-chart-before", after: "bg-chart-after" };

export function QuizTab({ quiz, disabled, onMark }: { quiz: QuizAnalysis; disabled: boolean; /** Left out: nothing can be marked (/demo). */ onMark?: (item: ReviewItem, correct: boolean) => void }) {
  const t = useTranslations("room.quizTab");
  const tq = useTranslations("quiz");
  const format = useFormatter();
  const number = (n: number) => format.number(n, { maximumFractionDigits: 1 });
  const share = (n: number) => format.number(n / quiz.compared, { style: "percent", maximumFractionDigits: 0 });
  const total = QUESTIONS.length;
  const shown = PHASES.filter((phase) => quiz[phase] !== null);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card className="flex flex-col gap-5">
        <div>
          <h2 className="text-lg font-semibold">{t("chartTitle", { total })}</h2>
          <p className="text-sm text-text-muted">{t(quiz.after === null ? "onlyBefore" : "bothCount", { count: quiz.compared })}</p>
        </div>
        <Legend phases={shown} />
        <div className="flex flex-col gap-1">
          <div className="flex flex-col gap-0.5 border-l border-border-strong py-1">
            {shown.map((phase) => (
              <Bar key={phase} phase={phase} part={quiz[phase]! / total} value={number(quiz[phase]!)} tip={t("tipAverage", { phase: t(phase), value: number(quiz[phase]!), total })} />
            ))}
          </div>
          <div aria-hidden="true" className="relative mr-12 h-5 text-sm text-text-subtle tabular-nums">
            {Array.from({ length: total + 1 }, (_, i) => <span key={i} className={cn("absolute", i > 0 && "-translate-x-1/2")} style={{ left: `${(i / total) * 100}%` }}>{i}</span>)}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <h3 className="font-semibold">{t("perQuestion")}</h3>
          {quiz.questions.map((q) => (
            <div key={q.id} className="flex flex-col gap-1.5">
              <p className="text-sm text-text-muted">{tq(`${q.id}.question`)}</p>
              <div className="flex flex-col gap-0.5 border-l border-border-strong py-1">
                {shown.map((phase) => (
                  <Bar key={phase} phase={phase} part={q[phase]! / quiz.compared} value={share(q[phase]!)} tip={t("tipQuestion", { phase: t(phase), n: q[phase]!, count: quiz.compared })} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <details className="border-t border-border pt-2">
          <summary className="flex min-h-tap cursor-pointer items-center font-semibold text-teal">{t("asTable")}</summary>
          <table className="w-full text-left text-sm">
            <thead className="text-text-muted">
              <tr>
                <th scope="col" className="py-2 font-semibold">{t("question")}</th>
                {shown.map((phase) => <th key={phase} scope="col" className="py-2 pl-3 text-right font-semibold">{t(phase)}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border border-t border-border">
              <tr>
                <th scope="row" className="py-2 font-normal">{t("averageRow", { total })}</th>
                {shown.map((phase) => <td key={phase} className="py-2 pl-3 text-right tabular-nums">{number(quiz[phase]!)}</td>)}
              </tr>
              {quiz.questions.map((q) => (
                <tr key={q.id}>
                  <th scope="row" className="py-2 font-normal">{tq(`${q.id}.question`)}</th>
                  {shown.map((phase) => <td key={phase} className="py-2 pl-3 text-right whitespace-nowrap tabular-nums">{t("outOf", { n: q[phase]!, count: quiz.compared })}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{t("reviewTitle")}</h2>
          {quiz.waiting > 0 && <Badge tone="warning" icon={<CircleHelp className="size-4" aria-hidden="true" />}>{t("waiting", { count: quiz.waiting })}</Badge>}
        </div>
        {quiz.review.length === 0 ? (
          <p className="text-text-muted">{t("reviewNone")}</p>
        ) : (
          <>
            <p className="text-text-muted">{t("reviewText")}</p>
            <ul className="flex flex-col gap-3">
              {quiz.review.map((item) => (
                <li key={`${item.studentId}-${item.phase}-${item.question}`} className={cn("flex flex-col gap-3 rounded-control border bg-surface-2 p-3", item.correct === null ? "border-warning/40" : "border-border")}>
                  <div className="flex items-center gap-3">
                    <StudentAvatar avatar={item.avatar} name={item.nickname} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold wrap-anywhere">{item.nickname}</p>
                      <p className="text-sm text-text-muted">{t(item.phase)}</p>
                    </div>
                  </div>
                  <p className="text-sm text-text-muted">{tq(`${item.question}.question`)}</p>
                  <p className="border-l-2 border-teal pl-3 wrap-anywhere">{item.answer}</p>
                  {onMark ? <div role="group" aria-label={t("markOf", { name: item.nickname })} className="grid grid-cols-2 gap-2">
                    <Mark pressed={item.correct === true} tone="right" disabled={disabled} onClick={() => onMark(item, true)}>{t("right")}</Mark>
                    <Mark pressed={item.correct === false} tone="wrong" disabled={disabled} onClick={() => onMark(item, false)}>{t("wrong")}</Mark>
                  </div> : <p className="text-sm text-text-muted">{t("markDemo")}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}

const Legend = ({ phases }: { phases: readonly Phase[] }) => {
  const t = useTranslations("room.quizTab");
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {phases.map((phase) => (
        <li key={phase} className="flex items-center gap-2">
          <span className={cn("size-3 rounded-sm", FILL[phase])} aria-hidden="true" />
          {t(phase)}
        </li>
      ))}
    </ul>
  );
};

/** One bar from the left line. The number stands at its end; pointing at it or tapping says more. */
function Bar({ phase, part, value, tip }: { phase: Phase; part: number; value: string; tip: string }) {
  return (
    <div tabIndex={0} role="img" aria-label={tip} className="group relative flex h-7 items-center rounded-sm">
      <div className="mr-12 flex flex-1 items-center">
        <div className={cn("h-5 shrink-0 rounded-r-sm transition-[width] duration-300", FILL[phase])} style={{ width: `${part * 100}%` }} />
        <span className="w-0 pl-2 text-sm font-semibold tabular-nums" aria-hidden="true">{value}</span>
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-2 z-10 hidden rounded-control border border-border-strong bg-surface-3 px-3 py-1.5 text-sm shadow-card group-hover:block group-focus:block">
        {tip}
      </span>
    </div>
  );
}

function Mark({ pressed, tone, children, ...props }: { pressed: boolean; tone: "right" | "wrong"; disabled: boolean; onClick: () => void; children: ReactNode }) {
  const Icon = tone === "right" ? Check : X;
  const on = tone === "right" ? "border-success bg-success-tint text-success" : "border-danger-solid bg-danger-tint text-danger";
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn("flex min-h-tap cursor-pointer items-center justify-center gap-2 rounded-control border px-3 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45", pressed ? on : "border-border-strong hover:bg-surface-3")}
      {...props}
    >
      <Icon className="size-5" aria-hidden="true" />
      {children}
    </button>
  );
}
