// Frame for playing without an account: no student, no bottom bar, nothing that saves.
import { getTranslations } from "next-intl/server";
import { SoundToggle } from "@/components/student/sound-toggle";
import { AppHeader, LanguageToggle } from "@/components/ui/app-header";
import { Badge } from "@/components/ui/badge";

export default async function DemoPlayLayout({ children }: LayoutProps<"/demo/play">) {
  const t = await getTranslations("demo");
  return (
    <>
      <AppHeader logoHref="/demo" shortLogoOnPhone>
        <LanguageToggle />
        <SoundToggle />
      </AppHeader>
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-8 [--bottom-nav:0rem] sm:px-6">
        <Badge tone="warning" icon={false} className="-mb-2 self-start">{t("savingOff")}</Badge>
        {children}
      </main>
    </>
  );
}
