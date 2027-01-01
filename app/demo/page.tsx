import { GraduationCap, Laptop } from "lucide-react";
import { useTranslations } from "next-intl";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DemoPage() {
  const t = useTranslations("demo");
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-text-muted">{t("text")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <GraduationCap className="size-8 text-teal" aria-hidden="true" />
            <h2 className="text-lg font-semibold">{t("asStudent")}</h2>
            <p className="text-text-muted">{t("asStudentText")}</p>
            <ButtonLink href="/student/map" variant="primary" size="lg" className="mt-auto">{t("asStudent")}</ButtonLink>
          </Card>
          <Card className="flex flex-col gap-3">
            <Laptop className="size-8 text-violet" aria-hidden="true" />
            <h2 className="text-lg font-semibold">{t("asTeacher")}</h2>
            <p className="text-text-muted">{t("asTeacherText")}</p>
            <ButtonLink href="/teacher/login" size="lg" className="mt-auto">{t("asTeacher")}</ButtonLink>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
