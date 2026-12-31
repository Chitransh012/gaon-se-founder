import { ArrowRight, GraduationCap, Laptop, Mail } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AuthCard, PlaceholderNote } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Checkbox, TextField } from "@/components/ui/field";
import { Segmented } from "@/components/ui/navigation";
import { PasswordField } from "@/components/ui/password-field";
import { placeholderTeacherSignIn } from "@/lib/placeholder-actions";

export default function TeacherLoginPage() {
  const t = useTranslations("teacherAuth");
  const tj = useTranslations("join");
  const icon = "size-5";
  const link = "inline-flex min-h-tap items-center hover:underline";
  return (
    <AuthCard
      title={t("loginTitle")}
      subtitle={t("loginSubtitle")}
      footer={
        <>
          <p className="text-sm text-text-subtle">{t("or")}</p>
          <Link href="/teacher/signup" className={`${link} text-teal`}>{t("newTeacher")}</Link>
          <Link href="/student/join" className={`${link} text-violet`}>{t("studentHint")}</Link>
        </>
      }
    >
      <Segmented
        label={tj("switchLabel")}
        options={[
          { label: tj("teacherTab"), href: "/teacher/login", active: true, icon: <Laptop className={icon} aria-hidden="true" /> },
          { label: tj("studentTab"), href: "/student/join", icon: <GraduationCap className={icon} aria-hidden="true" /> },
        ]}
      />
      <form action={placeholderTeacherSignIn} className="flex flex-col gap-5">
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
          required
          trailingLabel={
            <Link href="/teacher/forgot-password" className={`${link} text-sm text-violet`}>
              {t("forgot")}
            </Link>
          }
        />
        <Checkbox name="remember" label={t("remember")} defaultChecked />
        <Button type="submit" variant="primary" size="lg" className="w-full">
          {t("signIn")}
          <ArrowRight className={icon} aria-hidden="true" />
        </Button>
      </form>
      <PlaceholderNote />
    </AuthCard>
  );
}
