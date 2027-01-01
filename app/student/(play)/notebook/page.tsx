import { BookOpen, Pause, Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AnswerCard } from "@/components/story/answer-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireStudent } from "@/lib/backend/student";
import { CHAPTER_KEYS } from "@/lib/chapters";
import { describeAnswers } from "@/lib/story/answers";
import { listAnswers } from "@/lib/story/store";

/** The student's own answers and the coach's replies. The one student page that still works while the teacher has paused the room. */
export default async function NotebookPage() {
  const { room, db, id } = await requireStudent();
  const answers = await describeAnswers(await listAnswers(db, id));
  const paused = room.status !== "open";
  const t = await getTranslations("notebook");
  const tj = await getTranslations("join");
  const tc = await getTranslations("chapters");
  const tch = await getTranslations("chapter");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      {paused && (
        <p role="status" className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>{tj("paused")}</span>
        </p>
      )}
      {CHAPTER_KEYS.map((key, i) => {
        const mine = answers.filter((a) => a.chapter === i + 1);
        if (!mine.length) return null;
        return (
          <section key={key} aria-labelledby={key} className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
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
    </>
  );
}
