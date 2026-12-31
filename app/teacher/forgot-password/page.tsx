import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth-card";
import { ForgotForm } from "@/components/teacher-auth/forgot-form";
import { ButtonLink } from "@/components/ui/button";

export default async function ForgotPasswordPage() {
  const t = await getTranslations("teacherAuth");
  return (
    <AuthCard
      title={t("forgotTitle")}
      subtitle={t("forgotSubtitle")}
      footer={
        <ButtonLink href="/teacher/login" variant="ghost" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
          {t("backToLogin")}
        </ButtonLink>
      }
    >
      <ForgotForm />
    </AuthCard>
  );
}
