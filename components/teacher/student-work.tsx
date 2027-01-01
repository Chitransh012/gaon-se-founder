// Parts of the teacher's answers panel that students never see: first picks, tries and what was right.
import { Check, CircleHelp, ListChecks, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { PHASES, QUESTIONS, type Phase } from "@/lib/quiz/quiz";
import type { ScoredAnswer } from "@/lib/quiz/score";
import type { StudentChoice } from "@/lib/story/answers";

export function ChoiceCard({ choice: { question, first, strong, final, tries } }: { choice: StudentChoice }) {
  const t = useTranslations("room.work");
  const Icon = strong ? Check : RotateCcw;
  return (
    <div className="flex flex-col gap-1.5 rounded-control border border-border p-3">
      <p className="text-sm text-text-muted">{question}</p>
      <p>
        <span className="text-sm text-text-muted">{t("first")} </span>
        <span className="font-semibold">{first}</span>
      </p>
      {final && (
        <p>
          <span className="text-sm text-text-muted">{t("final")} </span>
          {final}
        </p>
      )}
      <p className={cn("flex items-center gap-1.5 text-sm font-semibold", strong ? "text-success" : "text-amber")}>
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {t(strong ? "strong" : "tries", { count: tries })}
      </p>
    </div>
  );
}

const MARKS = { right: [Check, "text-success"], wrong: [X, "text-danger"], waiting: [CircleHelp, "text-warning"] } as const;

export function QuizWork({ quiz }: { quiz: Partial<Record<Phase, ScoredAnswer[]>> }) {
  const t = useTranslations("room.work");
  const tp = useTranslations("room.quizTab");
  const tq = useTranslations("quiz");
  const option = (id: string) => QUESTIONS.at(-1)!.options!.find((o) => o.id === id)?.id as "ignore" | "ask-people" | "spend-money" | "complain" | undefined;
  return (
    <section aria-labelledby="quiz-work" className="flex flex-col gap-3">
      <h3 id="quiz-work" className="flex items-center gap-2 text-lg font-semibold">
        <ListChecks className="size-5 text-teal" aria-hidden="true" />
        {t("quiz")}
      </h3>
      {!quiz.before && !quiz.after && <p className="text-text-muted">{t("noQuiz")}</p>}
      {(quiz.before || quiz.after) &&
        QUESTIONS.map((q) => (
          <div key={q.id} className="flex flex-col gap-2 rounded-control bg-surface-2 p-3">
            <p className="text-sm text-text-muted">{tq(`${q.id}.question`)}</p>
            <dl className="grid gap-2 sm:grid-cols-2">
              {PHASES.map((phase) => {
                const answer = quiz[phase]?.find((a) => a.question === q.id);
                if (!answer) return null;
                const mark = answer.correct === null ? "waiting" : answer.correct ? "right" : "wrong";
                const [Icon, tone] = MARKS[mark];
                const picked = option(String(answer.answer));
                return (
                  <div key={phase} className={cn("border-l-2 pl-3", phase === "before" ? "border-chart-before" : "border-chart-after")}>
                    <dt className="text-sm font-semibold text-text-muted">{tp(phase)}</dt>
                    <dd className="font-semibold wrap-anywhere">{q.id === "problem" && picked ? tq(`problem.${picked}`) : answer.answer}</dd>
                    <dd className={cn("flex items-center gap-1.5 text-sm font-semibold", tone)}>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {t(mark)}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        ))}
    </section>
  );
}
