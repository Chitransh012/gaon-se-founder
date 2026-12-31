"use client";

import { Award, BookOpen, Map as MapIcon, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BottomNav } from "@/components/ui/navigation";

/** Student bottom navigation; highlights the current section. */
export function StudentBottomNav() {
  const t = useTranslations("nav");
  const path = usePathname();
  const icon = "size-5";
  return (
    <BottomNav
      label={t("main")}
      items={[
        { label: t("map"), href: "/student/map", active: path.startsWith("/student/map") || path.startsWith("/student/chapter"), icon: <MapIcon className={icon} aria-hidden="true" /> },
        { label: t("notebook"), href: "/student/notebook", active: path.startsWith("/student/notebook"), icon: <BookOpen className={icon} aria-hidden="true" /> },
        { label: t("certificate"), href: "/student/map#finish", icon: <Award className={icon} aria-hidden="true" /> },
        { label: t("switchUser"), href: "/student/join", icon: <UserRound className={icon} aria-hidden="true" /> },
      ]}
    />
  );
}
