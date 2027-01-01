"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useSound } from "@/lib/sound";
import { voiceFile } from "@/lib/story/format";
import { useBeat, useVoiceLoading } from "@/lib/story/narrator";
import { pieces } from "@/lib/story/words";

/** A text that lights each word while its voice says it. Only colours change, so the lines never move. */
export function Spoken({ text, audio }: { text: string; audio?: string }) {
  const locale = useLocale();
  const beat = useBeat(audio ? voiceFile(locale, audio) : null);
  return pieces(text).map((piece, i) =>
    piece.word === undefined ? piece.text : (
      <span key={i} data-lit={(beat && piece.word >= beat.from && piece.word <= beat.to) || undefined} className="rounded-sm data-lit:bg-teal data-lit:text-ink data-lit:shadow-[0_0_0_2px_var(--color-teal)]">
        {piece.text}
      </span>
    ),
  );
}

/** Reads the lines on screen once more. `dark`: on the light speech bubble. Off while the sound is off.
 * 48 px to tap, but no taller than a line of text: phones need the height. */
export function ListenButton({ onClick, dark = false }: { onClick: () => void; dark?: boolean }) {
  const t = useTranslations("player");
  const on = useSound();
  const loading = useVoiceLoading() && on;
  const Icon = on ? Volume2 : VolumeX;
  return (
    <IconButton
      label={t(on ? "listen" : "soundIsOff")}
      disabled={!on}
      aria-busy={loading || undefined}
      onClick={onClick}
      className={cn("-my-2.5 shrink-0 disabled:cursor-not-allowed disabled:opacity-45", dark ? "text-ink/80! hover:bg-ink/10!" : "text-teal!")}
    >
      {/* Breathes while the voice is on its way, after a moment: most voices are here already. */}
      <Icon className={cn("size-6", loading && "animate-pulse [animation-delay:300ms]")} aria-hidden="true" />
    </IconButton>
  );
}
