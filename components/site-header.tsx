import { LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { AppHeader, LanguageToggle } from "@/components/ui/app-header";
import { ButtonLink } from "@/components/ui/button";

/** Header for public pages: logo, language toggle, sign in. */
export function SiteHeader() {
  const t = useTranslations("common");
  return (
    <AppHeader>
      <LanguageToggle />
      <ButtonLink
        href="/teacher/login"
        variant="ghost"
        className="hidden sm:inline-flex"
        icon={<LogIn className="size-5" aria-hidden="true" />}
      >
        {t("signIn")}
      </ButtonLink>
    </AppHeader>
  );
}
