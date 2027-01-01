"use client";

import { ArrowRight, BookOpen, CircleAlert, Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react";
import { Finish } from "@/components/art/journey/finish";
import { NextBar } from "@/components/story/next-bar";
import { ListenButton, Spoken } from "@/components/story/spoken";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { line } from "@/lib/ending/lines";
import type { CertificateFacts, EndingView } from "@/lib/ending/store";
import { useNarration, type SpokenLine } from "@/lib/story/use-narration";
import { useHydrated } from "@/lib/use-hydrated";
import { CERTIFICATE_LINE, CertificateCard } from "./certificate-card";
import { MissionsCard, missionLines } from "./missions-card";
import { PlanCard, planLines } from "./plan-card";

// A little longer than the server needs at most (15 s for the AI, plus the database).
const TIMEOUT_MS = 25_000;
// Next stays in the same place: the second half of a double tap must not skip a card.
const DOUBLE_TAP_MS = 350;
const INTRO = line("intro");
type Made = "ok" | "offline" | "paused" | "signedOut";

async function makePlan(studentId: string): Promise<Made> {
  try {
    const reply = await fetch("/api/plan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentId }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (reply.ok) return "ok";
    if (reply.status === 423) return "paused";
    // Signed out, or a classmate has signed in on this phone.
    if (reply.status === 401 || reply.status === 409) return "signedOut";
  } catch {
    /* no internet, or too slow */
  }
  return "offline";
}

/** The end of the journey, one card at a time: the plan is made, then the missions, then the certificate. */
export function EndingPlayer({ studentId, plan, texts, voices, certificate }: EndingView & { studentId: string; certificate: CertificateFacts }) {
  const t = useTranslations("ending");
  const tp = useTranslations("player");
  const tm = useTranslations("map");
  const router = useRouter();
  const ready = useHydrated();
  const [at, setAt] = useState(0); // 0: the start, then the plan, the missions and the certificate
  const [sending, setSending] = useState(false);
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState<"offline" | "paused" | null>(null);

  const cards: SpokenLine[][] = [[INTRO], plan ? planLines(plan.rows, plan.summary) : [], plan ? missionLines(plan.missions) : [], [CERTIFICATE_LINE]];
  const { say, hasVoice } = useNarration({ texts, voices, onScreen: cards[at], soon: [...cards[at], ...(cards[at + 1] ?? [])].map((l) => l.audio) });

  const panel = useRef<HTMLDivElement>(null);
  const lastTap = useRef(-DOUBLE_TAP_MS);
  useEffect(() => {
    if (at > 0) panel.current?.focus({ preventScroll: true });
  }, [at]);

  function open(event: MouseEvent, next: number) {
    if (event.timeStamp - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = event.timeStamp;
    window.scrollTo(0, 0);
    setAt(next);
    say(cards[next]);
  }

  async function make() {
    say(cards[0]);
    setSending(true);
    setFailed(null);
    const made = await makePlan(studentId);
    setSending(false);
    if (made === "ok") startLoading(() => router.refresh()); // the page comes back with the plan, and the certificate opens in the bottom bar
    else if (made === "signedOut") router.replace("/student/join");
    else setFailed(made);
  }

  const listen = hasVoice && <ListenButton onClick={() => say(cards[at])} />;
  if (!plan || at === 0) {
    return (
      <div className="relative flex flex-col items-center gap-4 rounded-card border border-teal/40 bg-surface px-4 py-8 text-center shadow-glow-teal">
        <div className="absolute top-4 right-2">{listen}</div>
        <Finish className="block h-40 w-auto" />
        <h1 className="text-2xl font-bold text-balance" role="status">{t(plan ? "ready" : "planTitle")}</h1>
        <p className="max-w-md text-lg text-text-muted"><Spoken text={texts[INTRO.text]} audio={INTRO.audio} /></p>
        {failed && (
          <p role="alert" className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-left text-warning">
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {t(failed)}
          </p>
        )}
        <Button
          variant="primary"
          size="lg"
          className="w-full sm:w-auto sm:min-w-60"
          loading={!ready || sending || loading}
          loadingLabel={ready ? t("making") : undefined}
          onClick={plan ? (event) => open(event, 1) : make}
          icon={<Flag className="size-5" aria-hidden="true" />}
        >
          {t(plan ? "open" : "make")}
        </Button>
      </div>
    );
  }

  return (
    <div ref={panel} tabIndex={-1} className="flex flex-col gap-4 focus:outline-none">
      <h1 className="sr-only">{t("planTitle")}</h1>
      <ProgressBar value={(at / 3) * 100} label={t("step", { n: at, total: 3 })} showValue={false} />
      {at === 1 && <PlanCard {...plan} texts={texts} listen={listen} />}
      {at === 2 && <MissionsCard missions={plan.missions} texts={texts} listen={listen} />}
      {at === 3 && <CertificateCard facts={certificate} texts={texts} listen={listen} />}
      {at < 3 ? (
        <NextBar>
          <Button variant="primary" size="lg" className="w-full" onClick={(event) => open(event, at + 1)}>
            {tp("next")}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </NextBar>
      ) : (
        <ButtonLink href="/student/notebook" variant="teal" size="lg" className="w-full" icon={<BookOpen className="size-5" aria-hidden="true" />}>{tm("viewNotebook")}</ButtonLink>
      )}
    </div>
  );
}
