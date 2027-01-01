import { GraduationCap, Laptop } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth-card";
import { LoginForm } from "@/components/teacher-auth/login-form";
import { Segmented } from "@/components/ui/navigation";
import { getSession } from "@/lib/backend/server";

export default async function TeacherLoginPage() {
  // Already signed in: the class pages decide where to go next (verify, setup or classes).
  if (await getSession()) redirect("/teacher/rooms");

  const t = await getTranslations("teacherAuth");
  const tj = await getTranslations("join");
  const icon = "size-5";
  const link = "inline-flex min-h-tap items-center hover:underline";
  return (
    <AuthCard
      title={t("loginTitle")}
      subtitle={t("loginSubtitle")}
      footer={
        <>
          <p className="text-sm text-text-subtle">{t("or")}</p>
          <CalmLink href="/teacher/signup" className={`${link} text-teal`}>{t("newTeacher")}</CalmLink>
          <CalmLink href="/student/join" className={`${link} text-violet`}>{t("studentHint")}</CalmLink>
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
      <LoginForm />
    </AuthCard>
  );
}
