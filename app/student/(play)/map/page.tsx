import { BookOpen, Flag } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { JourneyMap } from "@/components/journey/journey-map";
import { ButtonLink } from "@/components/ui/button";
import { requireOpenRoom } from "@/lib/backend/student";
import { loadPlan } from "@/lib/ending/store";
import { loadQuizDone } from "@/lib/quiz/store";
import { listProgress } from "@/lib/story/store";

export default async function StudentMapPage() {
  const student = await requireOpenRoom();
  const [progress, quiz, plan] = await Promise.all([listProgress(student.db, student.id), loadQuizDone(student.db, student.id), loadPlan(student)]);
  const t = await getTranslations("map");
  return (
    <>
      <h1 className="text-center text-2xl font-bold">{t("title")}</h1>
      {/* The glow may reach past the edge of a phone: cut it there, so the page never moves sideways. */}
      <div className="-mx-4 overflow-x-clip px-4 sm:-mx-6 sm:px-6">
        <JourneyMap progress={progress} quiz={quiz} planMade={plan !== null} />
      </div>
      <section aria-labelledby="plan" className="frame-ai flex flex-col gap-4 rounded-card p-4 sm:flex-row sm:items-center sm:justify-between md:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="plan" className="flex items-center gap-2 text-lg font-semibold">
            <Flag className="size-5 text-coral-soft" aria-hidden="true" />
            {t("planTitle")}
          </h2>
          <p className="text-text-muted">{t(plan ? "planReady" : "planText")}</p>
        </div>
        <ButtonLink href="/student/notebook" variant="teal" className="shrink-0" icon={<BookOpen className="size-5" aria-hidden="true" />}>
          {t("viewNotebook")}
        </ButtonLink>
      </section>
    </>
  );
}
