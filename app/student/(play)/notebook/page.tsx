import { BookOpen, Flag, ListChecks, Pause, Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EndingCards } from "@/components/ending/ending-cards";
import { AnswerCard } from "@/components/story/answer-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireStudent } from "@/lib/backend/student";
import { CHAPTER_KEYS } from "@/lib/chapters";
import { certificateFacts, viewEnding } from "@/lib/ending/store";
import { PHASES, QUESTIONS, type QuizAnswers } from "@/lib/quiz/quiz";
import { loadQuizAnswers } from "@/lib/quiz/store";
import { describeAnswers } from "@/lib/story/answers";
import { listAnswers } from "@/lib/story/store";

/**
 * Everything the student made: the plan, the missions and the certificate, then the answers with the coach's
 * replies, and both quizzes. It still works while the teacher has paused the room.
 */
export default async function NotebookPage() {
  const student = await requireStudent();
  const { room, db, id } = student;
  const [answers, quiz] = await Promise.all([listAnswers(db, id).then(describeAnswers), loadQuizAnswers(db, id)]);
  const ending = quiz.after && (await Promise.all([viewEnding(student), certificateFacts(student, quiz.after)]));
  const paused = room.status !== "open";
  const t = await getTranslations("notebook");
  const te = await getTranslations("ending");
  const tj = await getTranslations("join");
  const tc = await getTranslations("chapters");
  const tch = await getTranslations("chapter");
  const text = (await getTranslations()) as unknown as (key: string) => string;
  const card = "flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-card";
  const quizAnswer = (given: Partial<QuizAnswers> | undefined, question: (typeof QUESTIONS)[number]) => {
    const option = question.options?.find((o) => o.id === given?.[question.id]);
    return option ? text(option.text) : given?.[question.id];
  };
  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      {paused && (
        <p role="status" className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>{tj("paused")}</span>
        </p>
      )}
      {!ending?.[0].plan && answers.length > 0 && (
        <section aria-labelledby="plan-soon" className={card}>
          <h2 id="plan-soon" className="flex items-center gap-2 text-lg font-semibold">
            <Flag className="size-5 text-coral-soft" aria-hidden="true" />
            {te("planTitle")}
          </h2>
          {ending && !paused ? (
            <ButtonLink href="/student/ending" variant="primary" size="lg" icon={<Flag className="size-5" aria-hidden="true" />}>{te("make")}</ButtonLink>
          ) : (
            <p className="text-text-muted">{te(ending ? "waiting" : "notYet")}</p>
          )}
        </section>
      )}
      {ending && <EndingCards {...ending[0]} certificate={ending[1]} />}

      {ending && <h2 className="mt-2 text-2xl font-semibold">{t("answers")}</h2>}
      {CHAPTER_KEYS.map((key, i) => {
        const mine = answers.filter((a) => a.chapter === i + 1);
        if (!mine.length) return null;
        return (
          <section key={key} aria-labelledby={key} className={card}>
            <h2 id={key} className="flex flex-col">
              <span className="text-sm font-semibold text-teal">{tch("title", { n: i + 1 })}</span>
              <span className="text-lg font-semibold">{tc(key)}</span>
            </h2>
            {mine.map((answer, n) => <AnswerCard key={n} answer={answer} />)}
          </section>
        );
      })}
      {!answers.length && (
        <EmptyState
          icon={<BookOpen className="size-7" aria-hidden="true" />}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={
            paused ? undefined : (
              <ButtonLink href="/student/chapter/1" variant="primary" icon={<Play className="size-5" aria-hidden="true" />}>
                {t("startChapter1")}
              </ButtonLink>
            )
          }
        />
      )}
      {(quiz.before || quiz.after) && (
        <section aria-labelledby="quiz" className={card}>
          <h2 id="quiz" className="flex items-center gap-2 text-lg font-semibold">
            <ListChecks className="size-5 text-teal" aria-hidden="true" />
            {t("quiz")}
          </h2>
          {/* Only what they said. Like the quiz itself, this doesn't say what was right. */}
          {QUESTIONS.map((q) => (
            <div key={q.id} className="flex flex-col gap-2 rounded-control bg-surface-2 p-3">
              <p className="text-sm text-text-muted">{text(q.text)}</p>
              <dl className="grid gap-2 sm:grid-cols-2">
                {PHASES.filter((phase) => quiz[phase]).map((phase) => (
                  <div key={phase} className={`border-l-2 pl-3 ${phase === "before" ? "border-indigo" : "border-coral"}`}>
                    <dt className="text-sm font-semibold text-text-muted">{t(phase)}</dt>
                    <dd className="font-semibold wrap-anywhere">{quizAnswer(quiz[phase]?.answers, q)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
