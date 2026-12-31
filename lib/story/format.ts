// The format of content/chapters/ch<n>.json, and a check for mistakes in it (run by `npm test`).
//
// Every text value is a key into BOTH message files, like "story.ch1.home.papa1".
// Every audio value is a file name without ".mp3": public/audio/hi/<name>.mp3 and .../en/<name>.mp3.
// Names of files that exist are listed in content/audio.json; anything else is silently skipped.
import type { Pose } from "@/components/art/svg";

export const CHARACTER_IDS = ["jay", "didi", "papa", "ramesh-uncle", "salma-aunty", "arjun", "vikram-bhaiya", "neha-di"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];
export const BACKGROUND_IDS = ["village-home", "market", "rooftop", "mela", "mobile-shop", "city-street", "incubator"] as const;
export type BackgroundId = (typeof BACKGROUND_IDS)[number];

/** Listed left to right as they stand on the stage, 3 at most. */
export interface SceneCharacter {
  id: CharacterId;
  pose: Pose;
  /** Walks in from this side. Left out: already standing there. */
  enter?: "left" | "right";
}

export interface Bubble {
  speaker: CharacterId;
  /** At most 15 words in each language. */
  text: string;
  audio?: string;
  /** How the speaker looks while saying it. Left out: as in `characters`. */
  pose?: Pose;
}

export interface Option {
  id: string;
  text: string;
  best?: boolean;
  /** Shown gently after a pick that isn't best. */
  outcome?: string;
  /** Voice for the outcome. */
  audio?: string;
}

interface SceneBase {
  /** Unique in the chapter. Saved as last_scene, so don't rename it once students are playing. */
  id: string;
  background: BackgroundId;
  characters: SceneCharacter[];
  bubbles: Bubble[];
}
export interface StoryScene extends SceneBase {
  type: "story";
}
export interface ChoiceScene extends SceneBase {
  type: "choice";
  /** `no` is saved as choice_no: 1, 2, 3... in the order of the story. */
  choice: { no: number; options: Option[] };
}
export type Scene = StoryScene | ChoiceScene;
export interface Chapter {
  chapter: number;
  scenes: Scene[];
}

export const MAX_BUBBLE_WORDS = 15;
/** "Hello, Jay!" is 2 words; a lone "-" or "।" isn't a word. */
export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Every text key a chapter uses. */
export function textKeys(chapter: Chapter): string[] {
  return chapter.scenes.flatMap((s) => [
    ...s.bubbles.map((b) => b.text),
    ...(s.type === "choice" ? s.choice.options.flatMap((o) => (o.outcome ? [o.text, o.outcome] : [o.text])) : []),
  ]);
}

/** Every mistake in a chapter file, in plain words. `texts` finds a message in one language. */
export function chapterProblems(chapter: Chapter, n: number, texts: Record<string, (key: string) => string | undefined>): string[] {
  const out: string[] = [];
  if (chapter.chapter !== n) out.push(`"chapter" is ${chapter.chapter}, but the file is ch${n}.json`);
  if (!chapter.scenes.length) out.push("has no scenes");
  const ids = new Set<string>();
  let choiceNo = 0;
  for (const scene of chapter.scenes) {
    const bad = (what: string) => out.push(`scene "${scene.id}": ${what}`);
    if (!/^[a-z0-9-]{1,40}$/.test(scene.id)) bad("id must be small letters, digits and -");
    if (ids.has(scene.id)) bad("id is used twice");
    ids.add(scene.id);
    if (!BACKGROUND_IDS.includes(scene.background)) bad(`unknown background "${scene.background}"`);

    const cast = scene.characters.map((c) => c.id);
    if (cast.length < 1 || cast.length > 3) bad("needs 1 to 3 characters");
    if (new Set(cast).size !== cast.length) bad("has the same character twice");
    for (const c of scene.characters) {
      if (!CHARACTER_IDS.includes(c.id)) bad(`unknown character "${c.id}"`);
      if (!["idle", "happy"].includes(c.pose)) bad(`unknown pose "${c.pose}"`);
      if (c.enter !== undefined && !["left", "right"].includes(c.enter)) bad(`"enter" must be left or right`);
    }

    if (!scene.bubbles.length) bad("needs a speech bubble");
    for (const b of scene.bubbles) {
      if (!cast.includes(b.speaker)) bad(`"${b.speaker}" speaks but isn't in the scene`);
      if (b.pose !== undefined && !["idle", "happy"].includes(b.pose)) bad(`unknown pose "${b.pose}"`);
      for (const [lang, find] of Object.entries(texts)) {
        const words = wordCount(find(b.text) ?? "");
        if (words > MAX_BUBBLE_WORDS) bad(`"${b.text}" has ${words} words in ${lang} (at most ${MAX_BUBBLE_WORDS})`);
      }
    }

    if (scene.type === "choice") {
      const { no, options } = scene.choice;
      if (no !== ++choiceNo) bad(`choice "no" should be ${choiceNo}`);
      if (options.length < 2 || options.length > 4) bad("needs 2 to 4 options");
      if (new Set(options.map((o) => o.id)).size !== options.length) bad("has the same option id twice");
      if (options.some((o) => !/^[a-z0-9-]{1,40}$/.test(o.id))) bad("option ids must be small letters, digits and -");
      if (!options.some((o) => o.best)) bad("needs a best option");
      if (options.some((o) => !o.best && !o.outcome)) bad("every option that isn't best needs an outcome");
    } else if (scene.type !== "story") bad("type must be story or choice");
  }
  for (const key of textKeys(chapter))
    for (const [lang, find] of Object.entries(texts)) if (!find(key)) out.push(`text "${key}" is missing in ${lang}`);
  const audio = chapter.scenes.flatMap((s) => [...s.bubbles.map((b) => b.audio), ...(s.type === "choice" ? s.choice.options.map((o) => o.audio) : [])]);
  for (const a of audio) if (a !== undefined && !/^[a-z0-9-]+$/.test(a)) out.push(`audio "${a}" must be small letters, digits and -`);
  return out;
}
