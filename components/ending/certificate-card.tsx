"use client";

import { Award, CircleAlert, CircleCheck, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Spoken } from "@/components/story/spoken";
import { Button } from "@/components/ui/button";
import { line } from "@/lib/ending/lines";
import type { CertificateFacts } from "@/lib/ending/store";
import { CERTIFICATE, drawCertificate } from "./draw-certificate";

export const CERTIFICATE_LINE = line("certificate");

/** The Young Founder certificate. Drawn in the browser and downloaded from there: it is never uploaded or stored. */
export function CertificateCard({ facts, texts, listen }: { facts: CertificateFacts; texts: Record<string, string>; listen: ReactNode }) {
  const t = useTranslations("ending");
  const tc = useTranslations("ending.certificate");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"drawing" | "ready" | "saved" | "failed">("drawing");
  const { name, room, date, points } = facts;
  // One string, so it is drawn again only when something on it changed (the language).
  const words = JSON.stringify({
    title: tc("title"), subtitle: tc("subtitle"), to: tc("to"), name, reason: tc("reason"),
    facts: [[tc("room"), room], [tc("date"), date], [tc("points"), `★ ${points}`]],
  });

  useEffect(() => {
    let current = true;
    // Drawn aside first: two languages in a row must not end up on top of each other.
    const aside = document.createElement("canvas");
    drawCertificate(aside, JSON.parse(words)).then(
      () => {
        if (!current || !canvas.current) return;
        Object.assign(canvas.current, CERTIFICATE);
        canvas.current.getContext("2d")?.drawImage(aside, 0, 0);
        setState("ready");
      },
      () => current && setState("failed"),
    );
    return () => { current = false; };
  }, [words]);

  function download() {
    canvas.current?.toBlob((picture) => {
      if (!picture) return setState("failed");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(picture);
      link.download = "young-founder-certificate.png";
      link.click();
      // Some phones read the picture a moment later.
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      setState("saved");
    }, "image/png");
  }

  return (
    <section id="certificate" aria-labelledby="certificate-title" className="flex scroll-mt-20 flex-col gap-4 rounded-card border border-border bg-surface px-4 py-5 shadow-card sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 id="certificate-title" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
          <Award className="size-6 shrink-0 text-amber" aria-hidden="true" />
          {t("certificateTitle")}
        </h2>
        {listen}
      </div>
      <p className="text-lg"><Spoken text={texts[CERTIFICATE_LINE.text]} audio={CERTIFICATE_LINE.audio} /></p>
      <canvas
        ref={canvas}
        {...CERTIFICATE}
        role="img"
        aria-label={tc("alt", { name, room, date, points })}
        className={`h-auto w-full rounded-control bg-bg transition-opacity duration-200 ${state === "drawing" ? "opacity-40" : ""}`}
      />
      <Button variant="primary" size="lg" className="w-full" disabled={state === "drawing" || state === "failed"} onClick={download} icon={<Download className="size-5" aria-hidden="true" />}>
        {tc("download")}
      </Button>
      <div role="status">
        {state === "saved" && <p className="flex items-center gap-2 text-success"><CircleCheck className="size-5 shrink-0" aria-hidden="true" />{tc("saved")}</p>}
        {state === "failed" && <p className="flex items-center gap-2 text-warning"><CircleAlert className="size-5 shrink-0" aria-hidden="true" />{tc("failed")}</p>}
      </div>
    </section>
  );
}
