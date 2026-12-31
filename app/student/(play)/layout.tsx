// Shared frame for the student's play pages (/student/map, /student/chapter/[n],
// /student/notebook). "(play)" is a route group: it groups files without
// adding anything to the URL.
import { useTranslations } from "next-intl";
import { StudentBottomNav } from "@/components/student-bottom-nav";
import { AppHeader, Avatar, LanguageToggle } from "@/components/ui/app-header";

export default function StudentPlayLayout({ children }: LayoutProps<"/student">) {
  const t = useTranslations();
  const name = t("sample.studentName");
  return (
    <>
      <AppHeader logoHref="/student/map">
        <span className="hidden items-center gap-2 min-[420px]:flex">
          <Avatar name={name} />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">{name}</span>
            <span className="text-sm text-amber tabular-nums">{t("ui.pointsStar", { points: 340 })}</span>
          </span>
        </span>
        <LanguageToggle />
      </AppHeader>
      {/* Bottom padding so nothing hides behind the fixed bottom nav on phones. */}
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-28 sm:px-6 md:pb-10">
        {children}
      </main>
      <StudentBottomNav />
    </>
  );
}
