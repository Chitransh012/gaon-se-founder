import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AuthCard, PlaceholderNote } from "@/components/auth-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { placeholderForgotPassword } from "@/lib/placeholder-actions";

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/teacher/forgot-password">) {
  const sent = (await searchParams).sent === "1";
  const t = await getTranslations("teacherAuth");
  const icon = "size-5";
  const back = (
    <ButtonLink href="/teacher/login" variant="ghost" icon={<ArrowLeft className={icon} aria-hidden="true" />}>
      {t("backToLogin")}
    </ButtonLink>
  );

  return (
    <AuthCard title={t("forgotTitle")} subtitle={t("forgotSubtitle")} footer={back}>
      {sent ? (
        // Same message whether or not the address has an account.
        <EmptyState icon={<MailCheck className="size-7" aria-hidden="true" />} title={t("sentTitle")} description={t("sentText")} />
      ) : (
        <form action={placeholderForgotPassword} className="flex flex-col gap-5">
          <TextField
            name="email"
            type="email"
            label={t("email")}
            placeholder={t("emailPlaceholder")}
            autoComplete="email"
            required
            icon={<Mail className={icon} aria-hidden="true" />}
          />
          <Button type="submit" variant="primary" size="lg" className="w-full">
            {t("sendLink")}
          </Button>
        </form>
      )}
      <PlaceholderNote />
    </AuthCard>
  );
}
