"use client";

// The plan, the missions and the certificate one below the other, for the notebook and the certificate page.
import { ListenButton } from "@/components/story/spoken";
import type { CertificateFacts, EndingView } from "@/lib/ending/store";
import { useNarration, type SpokenLine } from "@/lib/story/use-narration";
import { CERTIFICATE_LINE, CertificateCard } from "./certificate-card";
import { MissionsCard, missionLines } from "./missions-card";
import { PlanCard, planLines } from "./plan-card";

/** `plan` is null before it is made, and on the certificate's own page. */
export function EndingCards({ plan, texts, voices, certificate }: EndingView & { certificate: CertificateFacts }) {
  // Nothing is read out by itself: each card has its own button.
  const { say } = useNarration({ texts, voices, onScreen: [], soon: [] });
  const listen = (lines: SpokenLine[]) => lines.some((l) => l.audio && voices.includes(l.audio)) && <ListenButton onClick={() => say(lines)} />;
  return (
    <>
      {plan && <PlanCard {...plan} texts={texts} listen={listen(planLines(plan.rows, plan.summary))} />}
      {plan && <MissionsCard missions={plan.missions} texts={texts} listen={listen(missionLines(plan.missions))} />}
      <CertificateCard facts={certificate} texts={texts} listen={listen([CERTIFICATE_LINE])} />
    </>
  );
}
