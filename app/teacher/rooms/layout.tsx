// Shared frame for /teacher/rooms and /teacher/rooms/[id]: the teacher header with sign-out.
// requireTeacher() sends anyone who isn't a signed-in, verified teacher away. Each page calls
// it again too: a layout isn't re-run when moving between its pages, a page always is.
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { SignOutButton } from "@/components/teacher-auth/sign-out-button";
import { AppHeader, TeacherHeaderActions } from "@/components/ui/app-header";
import { clientMessages } from "@/lib/client-messages";
import { requireTeacher } from "@/lib/backend/teacher";

export default async function TeacherRoomsLayout({ children }: LayoutProps<"/teacher/rooms">) {
  const { profile } = await requireTeacher();
  return (
    <>
      <AppHeader logoHref="/teacher/rooms" shortLogoOnPhone>
        <TeacherHeaderActions name={profile.display_name}>
          <SignOutButton />
        </TeacherHeaderActions>
      </AppHeader>
      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <NextIntlClientProvider messages={clientMessages(await getMessages(), { room: true })}>{children}</NextIntlClientProvider>
      </main>
    </>
  );
}
