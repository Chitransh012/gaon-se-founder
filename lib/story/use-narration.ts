"use client";

// The voices of a page with a story or questions: plays them, loads them early, and follows the sound switch.
import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";
import { isOn, subscribe as onSoundSwitch, useSound } from "@/lib/sound";
import { voiceFile } from "./format";
import { play, preload, stop } from "./narrator";

/** `text` is a key into `texts`. */
export interface SpokenLine {
  text: string;
  audio?: string;
}

/**
 * `voices`: the files that exist; others are skipped. `onScreen`: what can be read out right now.
 * `soon`: voices to load early. `hasVoice`: is there something to listen to again?
 */
export function useNarration({ texts, voices, onScreen, soon }: { texts: Record<string, string>; voices: string[]; onScreen: SpokenLine[]; soon: (string | undefined)[] }) {
  const locale = useLocale();
  const exists = (name: string | undefined): name is string => name !== undefined && voices.includes(name);

  /** Call this directly in a tap handler (see narrator.ts). Without a voice, or with the sound off, it only stops the last one. */
  function say(lines: SpokenLine[]) {
    play(isOn() ? lines.flatMap((l) => (exists(l.audio) ? [{ file: voiceFile(locale, l.audio), text: texts[l.text] }] : [])) : []);
  }

  // The switch in the header: off stops the voice at once, on reads what is on screen.
  const readScreen = useRef(() => {});
  useEffect(() => {
    readScreen.current = () => say(onScreen);
  });
  useEffect(() => onSoundSwitch(() => readScreen.current()), []);
  useEffect(() => stop, []);

  // Not with the sound off: that would waste the student's data.
  const sound = useSound();
  const files = soon.filter(exists).map((name) => voiceFile(locale, name)).join(" ");
  useEffect(() => {
    if (sound && files) void preload(files.split(" "));
  }, [sound, files]);

  return { say, stop, hasVoice: onScreen.some((l) => exists(l.audio)) };
}
