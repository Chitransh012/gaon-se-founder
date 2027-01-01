// Shared frame for the student's play pages (/student/map, /student/chapter/[n],
// /student/quiz, /student/ending, /student/notebook, /student/certificate). "(play)" is a route group: it groups files without
// adding anything to the URL.
// requireStudent() sends anyone who isn't a signed-in student to the join page. Each page
// checks again too: a layout isn't re-run when moving between its pages, a page always is.
import { getTranslations } from "next-intl/server";
import { StudentBottomNav } from "@/components/student-bottom-nav";
import { StudentAvatar } from "@/components/student/pictures";
import { SoundToggle } from "@/components/student/sound-toggle";
import { SaveSync } from "@/components/story/save-sync";
import { AppHeader, LanguageToggle } from "@/components/ui/app-header";
import { requireStudent } from "@/lib/backend/student";
import { loadQuizDone } from "@/lib/quiz/store";
import { listProgress } from "@/lib/story/store";

export default async function StudentPlayLayout({ children }: LayoutProps<"/student">) {
  const student = await requireStudent();
  const t = await getTranslations("ui");
  const [progress, quiz] = await Promise.all([listProgress(student.db, student.id), loadQuizDone(student.db, student.id)]);
  const points = progress.reduce((sum, chapter) => sum + chapter.points, 0);
  return (
    <>
      <AppHeader logoHref="/student/map" shortLogoOnPhone>
        <span className="flex min-w-0 items-center gap-1.5 max-sm:mr-1 sm:mr-2 sm:gap-2.5">
          <StudentAvatar avatar={student.avatar} name={student.nickname} />
          <span className="flex min-w-0 flex-col text-xs leading-tight sm:text-sm">
            <span className="truncate text-sm font-semibold" title={student.nickname}>{student.nickname}</span>
            <span className="whitespace-nowrap text-text-muted tabular-nums">
              <span className="max-sm:sr-only">{t("roomCode", { code: "" })}</span>{student.room.code}
            </span>
            <span className="font-semibold whitespace-nowrap text-amber tabular-nums">{t("pointsStar", { points })}<span className="sr-only"> {t("founderPoints")}</span></span>
          </span>
        </span>
        <LanguageToggle />
        <SoundToggle />
      </AppHeader>
      {/* Bottom padding so nothing hides behind the fixed bottom nav. */}
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-28 sm:px-6">
        {children}
        <SaveSync studentId={student.id} />
      </main>
      <StudentBottomNav finished={quiz.after} />
    </>
  );
}
