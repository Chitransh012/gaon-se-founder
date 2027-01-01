import { Flag, Footprints, HandCoins, Heart, LifeBuoy, Lightbulb, Rocket, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Spoken } from "@/components/story/spoken";
import { cn } from "@/lib/cn";
import { CHEER } from "@/lib/ending/lines";
import type { PlanRow } from "@/lib/ending/plan";

const LOOK = {
  problem: { Icon: Lightbulb, colour: "text-teal" },
  step: { Icon: Footprints, colour: "text-indigo" },
  price: { Icon: HandCoins, colour: "text-amber" },
  backup: { Icon: LifeBuoy, colour: "text-violet" },
  dream: { Icon: Rocket, colour: "text-coral-soft" },
};

/** What is read out: the fixed sentences. The student's own words and the AI's have no voice. */
export const planLines = (rows: PlanRow[], summary: [string, string] | null) => [...rows.flatMap((r) => [r.label, ...r.sentences]), ...(summary ? [] : CHEER)];

/** My Founder Plan: five fixed sentences, the student's own words beside each, and two encouraging lines. */
export function PlanCard({ rows, summary, texts, listen }: { rows: PlanRow[]; summary: [string, string] | null; texts: Record<string, string>; listen: ReactNode }) {
  const t = useTranslations("ending");
  const tc = useTranslations("coach");
  return (
    <section id="plan" aria-labelledby="plan-title" className="scroll-mt-20 overflow-hidden rounded-card border border-teal/40 bg-surface shadow-glow-teal">
      <div aria-hidden="true" className="h-1.5 bg-gradient-brand" />
      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="plan-title" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Flag className="size-6 shrink-0 text-coral-soft" aria-hidden="true" />
            {t("planTitle")}
          </h2>
          {listen}
        </div>
        <ol className="flex flex-col divide-y divide-border">
          {rows.map(({ id, label, sentences, quote }) => {
            const { Icon, colour } = LOOK[id];
            return (
              <li key={id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                <span aria-hidden="true" className={cn("mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3", colour)}>
                  <Icon className="size-5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className={cn("text-sm font-bold", colour)}><Spoken text={texts[label.text]} audio={label.audio} /></h3>
                  {sentences.map((s) => <p key={s.text} className="text-lg leading-snug font-semibold"><Spoken text={texts[s.text]} audio={s.audio} /></p>)}
                  {quote && <Quote label={t(`words.${quote.label}`)} words={quote.words} />}
                </div>
              </li>
            );
          })}
        </ol>
        <div className={cn("flex items-start gap-3 rounded-card border px-4 py-3", summary ? "border-violet/40 bg-ai-tint" : "border-amber/40 bg-warning-tint")}>
          <span aria-hidden="true" className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", summary ? "bg-violet/25 text-ai" : "bg-amber/20 text-amber")}>
            {summary ? <Sparkles className="size-5" /> : <Heart className="size-5" />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {/* Only the AI's own words are labelled as AI. */}
            <h3 className={cn("text-sm font-bold", summary ? "text-violet" : "text-amber")}>{summary ? tc("name") : t("cheerTitle")}</h3>
            {summary
              ? summary.map((s, i) => <p key={i} className="text-lg wrap-anywhere">{s}</p>)
              : CHEER.map((s) => <p key={s.text} className="text-lg"><Spoken text={texts[s.text]} audio={s.audio} /></p>)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The student's own words, in quotation marks. `standIn`: shown when there are none. */
export function Quote({ label, words, standIn }: { label?: string; words: string | null; standIn?: string }) {
  return (
    <div className="mt-1 rounded-control bg-surface-2 px-3 py-2">
      {label && <p className="text-sm text-text-muted">{label}</p>}
      <p className="wrap-anywhere">{words ? `“${words}”` : standIn}</p>
    </div>
  );
}
