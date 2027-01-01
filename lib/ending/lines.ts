// The ending's fixed texts that have a voice: everything under "endingVoice" in the message files
// (scripts/generate-audio.ts makes the same names). Small, because the phone needs it too.
export interface Line {
  /** A key into the message files. */
  text: string;
  audio: string;
}
export const line = (key: string): Line => ({ text: `endingVoice.${key}`, audio: `end-${key.replaceAll(".", "-")}` });
/** The plan's last two lines when there are none from the AI. */
export const CHEER = [line("plan.cheer.one"), line("plan.cheer.two")];
