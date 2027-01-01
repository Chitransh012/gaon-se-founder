import { Target } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Spoken } from "@/components/story/spoken";
import { line } from "@/lib/ending/lines";
import type { Mission } from "@/lib/ending/plan";
import { Quote } from "./plan-card";

const INTRO = line("missions.intro");
export const missionLines = (missions: Mission[]) => [INTRO, ...missions.flatMap((m) => [m.title, m.lead, m.then])];

/** Three small things to do away from the phone, with the student's own words written into each. */
export function MissionsCard({ missions, texts, listen }: { missions: Mission[]; texts: Record<string, string>; listen: ReactNode }) {
  const t = useTranslations("ending");
  return (
    <section id="missions" aria-labelledby="missions-title" className="flex scroll-mt-20 flex-col gap-4 rounded-card border border-border bg-surface px-4 py-5 shadow-card sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 id="missions-title" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
          <Target className="size-6 shrink-0 text-amber" aria-hidden="true" />
          {t("missionsTitle")}
        </h2>
        {listen}
      </div>
      <p className="text-text-muted"><Spoken text={texts[INTRO.text]} audio={INTRO.audio} /></p>
      <ol className="flex flex-col gap-3">
        {missions.map((m, i) => (
          <li key={m.id} className="flex items-start gap-3 rounded-card border border-border-strong/50 bg-bg/50 p-3 sm:p-4">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-cta text-lg font-bold text-ink">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <h3 className="text-lg font-bold">
                <span className="sr-only">{t("mission", { n: i + 1 })}: </span>
                <Spoken text={texts[m.title.text]} audio={m.title.audio} />
              </h3>
              <p><Spoken text={texts[m.lead.text]} audio={m.lead.audio} /></p>
              <Quote words={m.words} standIn={t(`noWords.${m.slot}`)} />
              <p className="font-semibold"><Spoken text={texts[m.then.text]} audio={m.then.audio} /></p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
