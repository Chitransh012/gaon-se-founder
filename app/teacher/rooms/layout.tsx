// Shared frame for /teacher/rooms and /teacher/rooms/[id]: the teacher header.
import { useTranslations } from "next-intl";
import { AppHeader, TeacherHeaderActions } from "@/components/ui/app-header";

export default function TeacherRoomsLayout({ children }: LayoutProps<"/teacher/rooms">) {
  const t = useTranslations("sample");
  return (
    <>
      <AppHeader logoHref="/teacher/rooms">
        <TeacherHeaderActions name={t("teacherName")} />
      </AppHeader>
      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </main>
    </>
  );
}
