// /demo: a look around without an account. Nothing here calls the AI or saves anything
// (lib/demo/sample-class.test.ts checks that): the coach's replies and the class report are saved ones.
import { Gamepad2, Laptop, Play } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { DemoLogin } from "@/components/demo/demo-login";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RoomDashboard } from "@/components/teacher/room-dashboard";
import { PageLoading } from "@/components/states/page-loading";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CHAPTER_KEYS } from "@/lib/chapters";
import { DEMO_EMAIL } from "@/lib/demo/account";
import { clientMessages } from "@/lib/client-messages";
import { loadDemoRoom } from "@/lib/demo/room";

export default async function DemoPage() {
  const t = await getTranslations("demo");
  const tc = await getTranslations("chapters");
  const password = process.env.DEMO_TEACHER_PASSWORD;
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-text-muted">{t("text")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <Gamepad2 className="size-8 text-teal" aria-hidden="true" />
            <h2 className="text-lg font-semibold">{t("asStudent")}</h2>
            <p className="text-text-muted">{t("asStudentText")}</p>
            {/* A short way in, where there is room for it. */}
            <ol className="grid grid-cols-2 gap-2 max-md:hidden">
              {CHAPTER_KEYS.map((key, i) => (
                <li key={key}>
                  <CalmLink href={`/demo/play/${i + 1}`} className="flex min-h-tap items-center gap-2 rounded-control border border-border bg-surface-2 px-3 py-2 text-sm font-semibold transition-colors duration-150 hover:border-teal">
                    <span className="text-teal tabular-nums" aria-hidden="true">{i + 1}</span>
                    {tc(key)}
                  </CalmLink>
                </li>
              ))}
            </ol>
            <ButtonLink href="/demo/play" variant="primary" size="lg" className="mt-auto" icon={<Play className="size-5" aria-hidden="true" />}>{t("asStudent")}</ButtonLink>
          </Card>
          {password && (
            <Card className="flex flex-col gap-3">
              <Laptop className="size-8 text-violet" aria-hidden="true" />
              <h2 className="text-lg font-semibold">{t("teacherTitle")}</h2>
              <p className="text-text-muted">{t("teacherText")}</p>
              <p className="text-sm text-text-muted">{t("teacherShared")}</p>
              <DemoLogin email={DEMO_EMAIL} password={password} />
            </Card>
          )}
        </div>
        <section aria-labelledby="dashboard" className="flex flex-col gap-6 border-t border-border pt-8">
          <h2 id="dashboard" className="-mb-4 text-2xl font-semibold">{t("dashboardTitle")}</h2>
          {/* On its own: the cards above don't wait for the database, and the phone sets it up in small steps. */}
          <Suspense fallback={<PageLoading cards={3} />}><Dashboard /></Suspense>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

async function Dashboard() {
  const t = await getTranslations("demo");
  const locale = await getLocale();
  // The player works without the database, so a problem there must not hide it.
  const room = await loadDemoRoom(locale).catch((e) => {
    console.error("demo room failed", e instanceof Error ? e.message : e);
    return null;
  });
  return (
    <>
      <p className="text-text-muted">{t(room ? "dashboardText" : "notReady")}</p>
      {room && (
        <NextIntlClientProvider messages={clientMessages(await getMessages(), { room: true })}>
          <RoomDashboard key={locale} initial={room} readOnly />
        </NextIntlClientProvider>
      )}
    </>
  );
}
