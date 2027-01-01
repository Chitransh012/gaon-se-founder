import { BookOpenText, Cloud, ClipboardList, Eye, KeyRound, Laptop, PenLine, Play, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { HeroLogo } from "@/components/home/hero-logo";
import { Reveal } from "@/components/home/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";
import { Card, Eyebrow } from "@/components/ui/card";
import { CHAPTER_KEYS } from "@/lib/chapters";

export default function HomePage() {
  const t = useTranslations("home");
  const tc = useTranslations("chapters");
  const ti = "size-6";

  const steps = [
    { icon: <BookOpenText className={ti} aria-hidden="true" />, title: t("step1Title"), text: t("step1Text") },
    { icon: <PenLine className={ti} aria-hidden="true" />, title: t("step2Title"), text: t("step2Text") },
    { icon: <ClipboardList className={ti} aria-hidden="true" />, title: t("step3Title"), text: t("step3Text") },
  ];
  const teacherPoints = [
    { icon: <KeyRound className={ti} aria-hidden="true" />, text: t("teacher1") },
    { icon: <Eye className={ti} aria-hidden="true" />, text: t("teacher2") },
    { icon: <Sparkles className={ti} aria-hidden="true" />, text: t("teacher3") },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 lg:gap-16 lg:px-8 lg:py-12">
        {/* Hero */}
        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h1 className="text-4xl font-bold text-balance lg:text-5xl">{t("title")}</h1>
            <p className="text-2xl font-semibold text-balance text-teal">{t("tagline")}</p>
            <p className="max-w-prose text-lg text-text-muted">
              <span className="block">{t("problem1")}</span>
              <span className="block">{t("problem2")}</span>
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-nowrap lg:*:px-4! lg:*:whitespace-nowrap">
              <ButtonLink href="/student/join" variant="primary" size="lg" icon={<Play className="size-5" aria-hidden="true" />}>
                {t("ctaStudent")}
              </ButtonLink>
              <ButtonLink href="/teacher/login" size="lg" icon={<Laptop className="size-5" aria-hidden="true" />}>
                {t("ctaTeacher")}
              </ButtonLink>
              <ButtonLink href="/demo" variant="teal" size="lg" icon={<Eye className="size-5" aria-hidden="true" />}>
                {t("ctaDemo")}
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs lg:max-w-sm">
            <HeroLogo />
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how" className="flex flex-col gap-4">
          <Reveal className="flex flex-col gap-1">
            <h2 id="how" className="scroll-mt-24 text-2xl font-semibold">{t("howTitle")}</h2>
            <p className="text-text-muted">{t("howText")}</p>
          </Reveal>
          <ol className="grid gap-4 lg:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal as="li" key={i} order={i}>
                <Card className="flex h-full flex-col gap-3">
                  <span className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-full bg-info-tint text-info">{s.icon}</span>
                    <span className="text-3xl font-bold text-text-subtle tabular-nums">{i + 1}</span>
                  </span>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-text-muted">{s.text}</p>
                </Card>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Journey */}
        <section aria-labelledby="journey" className="flex flex-col gap-4">
          <Reveal><h2 id="journey" className="text-2xl font-semibold">{t("journeyTitle")}</h2></Reveal>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CHAPTER_KEYS.map((key, i) => (
              <Reveal as="li" key={key} order={i} className="flex min-h-tap items-center gap-3 rounded-control border border-border bg-surface px-4 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-brand font-bold text-ink tabular-nums">{i + 1}</span>
                <span className="font-semibold">{tc(key)}</span>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Teachers */}
        <section aria-labelledby="features" className="flex flex-col gap-4">
          <Reveal><h2 id="features" className="scroll-mt-24 text-2xl font-semibold">{t("teacherTitle")}</h2></Reveal>
          <ul className="grid gap-4 lg:grid-cols-3">
            {teacherPoints.map((p, i) => (
              <Reveal as="li" key={i} order={i}>
                <Card className="flex h-full items-start gap-3">
                  <span className="text-violet">{p.icon}</span>
                  <p>{p.text}</p>
                </Card>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Privacy */}
        <section aria-labelledby="safe">
          <Reveal>
            <Card className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-success-tint text-success">
                <ShieldCheck className="size-7" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-2">
                <h2 id="safe" className="text-xl font-semibold">{t("trustTitle")}</h2>
                <p>{t("trust1")}</p>
                <p>{t("trust2")}</p>
              </div>
            </Card>
          </Reveal>
        </section>
        <p className="flex items-center justify-center gap-2 font-semibold text-text-muted">
          <Cloud className="size-5 text-amber" aria-hidden="true" />
          {t("builtOn")}
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
