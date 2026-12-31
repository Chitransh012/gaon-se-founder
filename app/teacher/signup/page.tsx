import { Mail, School, UserRound } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AuthCard, PlaceholderNote } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { placeholderTeacherSignIn } from "@/lib/placeholder-actions";

export default function TeacherSignupPage() {
  const t = useTranslations("teacherAuth");
  const icon = "size-5";
  return (
    <AuthCard
      title={t("signupTitle")}
      subtitle={t("signupSubtitle")}
      footer={
        <Link href="/teacher/login" className="inline-flex min-h-tap items-center text-teal hover:underline">
          {t("haveAccount")}
        </Link>
      }
    >
      <form action={placeholderTeacherSignIn} className="flex flex-col gap-5">
        <TextField
          name="name"
          label={t("fullName")}
          placeholder={t("fullNamePlaceholder")}
          autoComplete="name"
          required
          icon={<UserRound className={icon} aria-hidden="true" />}
        />
        <TextField
          name="school"
          label={t("school")}
          placeholder={t("schoolPlaceholder")}
          autoComplete="organization"
          required
          icon={<School className={icon} aria-hidden="true" />}
        />
        <TextField
          name="email"
          type="email"
          label={t("email")}
          placeholder={t("emailPlaceholder")}
          autoComplete="email"
          required
          icon={<Mail className={icon} aria-hidden="true" />}
        />
        <PasswordField
          name="password"
          label={t("password")}
          helper={t("passwordHelp")}
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Button type="submit" variant="primary" size="lg" className="w-full">
          {t("createAccount")}
        </Button>
      </form>
      <PlaceholderNote />
    </AuthCard>
  );
}
