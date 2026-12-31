import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth-card";
import { VerifyForm } from "@/components/teacher-auth/verify-form";
import { getSession } from "@/lib/backend/server";
import { readOwnProfile } from "@/lib/backend/teacher";

/** Sign-up step 2: the emailed 6-digit code. Needs a session (made at sign-up or sign-in). */
export default async function TeacherVerifyPage() {
  const session = await getSession();
  if (!session) redirect("/teacher/login");
  const verified = Boolean(session.user.emailVerified);
  if (verified && (await readOwnProfile(session.access_token))) redirect("/teacher/rooms");

  const t = await getTranslations("teacherAuth");
  const email = session.user.email ?? "";
  return (
    <AuthCard
      title={verified ? t("finishing") : t("verifyTitle")}
      subtitle={verified ? "" : t("verifySubtitle", { email })}
    >
      <VerifyForm email={email} verified={verified} />
    </AuthCard>
  );
}
