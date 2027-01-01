import { CalmLink } from "@/components/states/calm-link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth-card";
import { SignupForm } from "@/components/teacher-auth/signup-form";
import { getSession } from "@/lib/backend/server";

export default async function TeacherSignupPage() {
  if (await getSession()) redirect("/teacher/rooms");

  const t = await getTranslations("teacherAuth");
  return (
    <AuthCard
      title={t("signupTitle")}
      subtitle={t("signupSubtitle")}
      footer={
        <CalmLink href="/teacher/login" className="inline-flex min-h-tap items-center text-teal hover:underline">
          {t("haveAccount")}
        </CalmLink>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
