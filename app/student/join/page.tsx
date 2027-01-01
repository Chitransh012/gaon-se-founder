import { GraduationCap, Laptop, Play } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth-card";
import { JoinFlow } from "@/components/student/join-flow";
import { StudentAvatar } from "@/components/student/pictures";
import { SwitchStudentButton } from "@/components/student/switch-student-button";
import { ButtonLink } from "@/components/ui/button";
import { Segmented } from "@/components/ui/navigation";
import { getStudent } from "@/lib/backend/student";

export default async function StudentJoinPage() {
  const t = await getTranslations("join");
  const student = await getStudent();

  // Someone is already playing on this phone: carry on, or hand the phone over.
  if (student) {
    const name = student.nickname;
    return (
      <AuthCard title={t("signedInAs", { name })} subtitle={student.room.name}>
        <div className="flex justify-center">
          <StudentAvatar avatar={student.avatar} name={name} />
        </div>
        <ButtonLink href="/student/map" variant="primary" size="lg" icon={<Play className="size-5" aria-hidden="true" />}>
          {t("keepPlaying")}
        </ButtonLink>
        <SwitchStudentButton />
        <p className="text-center text-sm text-text-muted">{t("notYou", { name })}</p>
      </AuthCard>
    );
  }

  const icon = "size-5";
  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <JoinFlow
        intro={
          <Segmented
            label={t("switchLabel")}
            options={[
              { label: t("studentTab"), href: "/student/join", active: true, icon: <GraduationCap className={icon} aria-hidden="true" /> },
              { label: t("teacherTab"), href: "/teacher/login", icon: <Laptop className={icon} aria-hidden="true" /> },
            ]}
          />
        }
        outro={
          <CalmLink href="/teacher/login" className="inline-flex min-h-tap items-center self-center text-violet hover:underline">
            {t("teacherHint")}
          </CalmLink>
        }
      />
    </AuthCard>
  );
}
