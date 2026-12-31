// Shared frame for the student's play pages (/student/map, /student/chapter/[n],
// /student/notebook). "(play)" is a route group: it groups files without
// adding anything to the URL.
// requireStudent() sends anyone who isn't a signed-in student to the join page. Each page
// checks again too: a layout isn't re-run when moving between its pages, a page always is.
import { getTranslations } from "next-intl/server";
import { StudentBottomNav } from "@/components/student-bottom-nav";
import { StudentAvatar } from "@/components/student/pictures";
import { SwitchStudentButton } from "@/components/student/switch-student-button";
import { AppHeader, LanguageToggle } from "@/components/ui/app-header";
import { requireStudent } from "@/lib/backend/student";

export default async function StudentPlayLayout({ children }: LayoutProps<"/student">) {
  const student = await requireStudent();
  const t = await getTranslations("ui");
  const { data } = await student.db.from("progress").select("founder_points").eq("student_id", student.id);
  const points = ((data ?? []) as { founder_points: number }[]).reduce((sum, row) => sum + row.founder_points, 0);
  return (
    <>
      <AppHeader logoHref="/student/map">
        <span className="hidden items-center gap-2 min-[420px]:flex">
          <StudentAvatar avatar={student.avatar} name={student.nickname} />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">{student.nickname}</span>
            <span className="text-sm text-amber tabular-nums">{t("pointsStar", { points })}</span>
          </span>
        </span>
        <LanguageToggle />
        {/* Phones have it in the bottom bar. */}
        <SwitchStudentButton className="hidden md:block" />
      </AppHeader>
      {/* Bottom padding so nothing hides behind the fixed bottom nav on phones. */}
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-28 sm:px-6 md:pb-10">
        {children}
      </main>
      <StudentBottomNav />
    </>
  );
}
