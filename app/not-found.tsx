import { Compass, House } from "lucide-react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/app-header";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  const t = useTranslations("states");
  return (
    <main id="main" className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <Logo />
      <EmptyState
        icon={<Compass className="size-7" aria-hidden="true" />}
        title={t("notFoundTitle")}
        description={t("notFoundText")}
        action={<ButtonLink href="/" variant="primary" icon={<House className="size-5" aria-hidden="true" />}>{t("home")}</ButtonLink>}
      />
    </main>
  );
}
