"use client";

import { Award, BookOpen, Map as MapIcon, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BottomNav } from "@/components/ui/navigation";
import { switchStudent } from "@/lib/student-actions";

/** Student bottom navigation; highlights the current section. */
export function StudentBottomNav() {
  const t = useTranslations("nav");
  const path = usePathname();
  const icon = "size-5";
  return (
    <BottomNav
      label={t("main")}
      items={[
        { label: t("map"), href: "/student/map", active: ["/student/map", "/student/chapter", "/student/quiz"].some((page) => path.startsWith(page)), icon: <MapIcon className={icon} aria-hidden="true" /> },
        { label: t("notebook"), href: "/student/notebook", active: path.startsWith("/student/notebook"), icon: <BookOpen className={icon} aria-hidden="true" /> },
        // The certificate comes in a later step. Until then this shows where it will be.
        { label: <>{t("certificate")}<span className="sr-only"> ({t("locked")})</span></>, href: "/student/map#finish", locked: true, icon: <Award className={icon} aria-hidden="true" /> },
        { label: t("switchStudent"), action: switchStudent, icon: <UserRound className={icon} aria-hidden="true" /> },
      ]}
    />
  );
}
