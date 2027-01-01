"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { IconButton } from "@/components/ui/button";
import { setSound, useSound } from "@/lib/sound";

/** Turns the voices of the story on and off (the voices come in Phase 9). */
export function SoundToggle() {
  const t = useTranslations("ui");
  const on = useSound();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <IconButton label={t(on ? "soundOff" : "soundOn")} onClick={() => setSound(!on)} className={on ? "text-teal!" : undefined}>
      <Icon className="size-6" aria-hidden="true" />
    </IconButton>
  );
}
