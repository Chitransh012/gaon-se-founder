// The format of content/chapters/ch<n>.json, and a check for mistakes in it (run by `npm test`).
//
// Every text value is a key into BOTH message files, like "story.ch1.home.papa1".
// Every audio value is a file name without ".mp3": public/audio/hi/<name>.mp3 and .../en/<name>.mp3.
// Names of files that exist are listed in content/audio.json; anything else is silently skipped.
import { POSES, type Pose } from "@/components/art/svg";

export const CHARACTER_IDS = ["jay", "didi", "papa", "ramesh-uncle", "salma-aunty", "arjun", "vikram-bhaiya", "neha-di"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];
export const BACKGROUND_IDS = ["village-home", "market", "rooftop", "mela", "mobile-shop", "city-street", "incubator", "jay-room"] as const;
export type BackgroundId = (typeof BACKGROUND_IDS)[number];

/** Listed left to right as they stand on the stage, 3 at most. */
export interface SceneCharacter {
  id: CharacterId;
  pose: Pose;
  /** Walks in from this side. Left out: already standing there. */
  enter?: "left" | "right";
}

export interface Bubble {
  /** Left out: the storyteller speaks, not a character. */
  speaker?: CharacterId;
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
  /** Shown after the pick. A best option can have one too; without it the story moves on by itself. */
  outcome?: string;
  /** Voice for the outcome. */
  audio?: string;
}

/** Something laid over the picture: a page of Jay's notebook, his slate or his dream. */
export type Notebook = {
  /** Appears with this bubble (0 is the first). Left out: there from the start. */
  from?: number;
} & (
  /** A tick for each person asked; the newest one is drawn while the student watches. */
  | { type: "ticks"; done: number; total: number }
  /** Counts up to `to` (10 at most: each one is a dot), out of `of` if that is given. `label` is a text key. */
  | { type: "counter"; to: number; of?: number; label: string }
  /** A few words (`text` is a key): on a notebook page, on the slate, or as the price of the big shop Jay dreams of. */
  | { type: "sign"; look: "page" | "slate" | "dream"; text: string }
);

interface SceneId {
  /** Unique in the chapter. Saved as last_scene, so don't rename it once students are playing. */
  id: string;
}
interface SceneBase extends SceneId {
  background: BackgroundId;
  characters: SceneCharacter[];
  bubbles: Bubble[];
  notebook?: Notebook;
}
export interface StoryScene extends SceneBase {
  type: "story";
}
export interface ChoiceScene extends SceneBase {
  type: "choice";
  /** `no` is saved as choice_no: 1, 2, 3... in the order of the story. */
  choice: {
    no: number;
    /** In any order: the player mixes them (lib/story/mix.ts). */
    options: Option[];
  };
}
/** The card "What real founders do". */
export interface LessonScene extends SceneId {
  type: "lesson";
  points: { text: string; audio?: string }[];
}

export const PROMPT_TYPES = ["what_would_you", "founder_plan"] as const;
export type PromptType = (typeof PROMPT_TYPES)[number];
export interface PromptOption {
  id: string;
  text: string;
  /** Another question above the text box for this option. */
  ask?: string;
  /** This option needs some words from the student, like "my own idea". */
  write?: boolean;
}
export interface Prompt {
  /** Saved as prompt_type. Each type once per chapter. */
  type: PromptType;
  title: string;
  question: string;
  audio?: string;
  /** Empty: the student only types. */
  options: PromptOption[];
  /** The question above the text box. */
  ask: string;
  /** Every option needs some words. */
  write?: boolean;
}
/** A question about the student's own ideas. No answer is wrong, and it gives no points. */
export interface PromptScene extends SceneId {
  type: "prompt";
  prompt: Prompt;
}

/** Scenes with a picture and speech bubbles. */
export type StageScene = StoryScene | ChoiceScene;
export type Scene = StageScene | LessonScene | PromptScene;
export const hasStage = (scene: Scene): scene is StageScene => scene.type === "story" || scene.type === "choice";

export const PROMPT_TEXT_MAX = 300;
/** Does this answer need words, not only a tapped option? */
export const needsText = (prompt: Prompt, option: string) => Boolean(prompt.write || !prompt.options.length || prompt.options.find((o) => o.id === option)?.write);
export interface Chapter {
  chapter: number;
  scenes: Scene[];
}

export const MAX_BUBBLE_WORDS = 15;
/** "Hello, Jay!" is 2 words; a lone "-" or "।" isn't a word. */
export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Every text key a chapter uses. */
export function textKeys(chapter: Chapter): string[] {
  return chapter.scenes.flatMap((s) => {
    if (s.type === "lesson") return s.points.map((p) => p.text);
    if (s.type === "prompt") {
      const { title, question, ask, options } = s.prompt;
      return [title, question, ask, ...options.flatMap((o) => (o.ask ? [o.text, o.ask] : [o.text]))];
    }
    return [
      ...s.bubbles.map((b) => b.text),
      ...(s.notebook?.type === "counter" ? [s.notebook.label] : s.notebook?.type === "sign" ? [s.notebook.text] : []),
      ...(s.type === "choice" ? s.choice.options.flatMap((o) => (o.outcome ? [o.text, o.outcome] : [o.text])) : []),
    ];
  });
}

function audioNames(scene: Scene): (string | undefined)[] {
  if (scene.type === "lesson") return scene.points.map((p) => p.audio);
  if (scene.type === "prompt") return [scene.prompt.audio];
  return [...scene.bubbles.map((b) => b.audio), ...(scene.type === "choice" ? scene.choice.options.map((o) => o.audio) : [])];
}

/** Every mistake in a chapter file, in plain words. `texts` finds a message in one language. */
export function chapterProblems(chapter: Chapter, n: number, texts: Record<string, (key: string) => string | undefined>): string[] {
  const out: string[] = [];
  if (chapter.chapter !== n) out.push(`"chapter" is ${chapter.chapter}, but the file is ch${n}.json`);
  if (!chapter.scenes.length) out.push("has no scenes");
  const ids = new Set<string>();
  let choiceNo = 0;
  const prompts = new Set<string>();
  for (const scene of chapter.scenes) {
    const bad = (what: string) => out.push(`scene "${scene.id}": ${what}`);
    if (!/^[a-z0-9-]{1,40}$/.test(scene.id)) bad("id must be small letters, digits and -");
    if (ids.has(scene.id)) bad("id is used twice");
    ids.add(scene.id);
    const checkOptions = (options: { id: string }[], most: number) => {
      if (options.length < 2 || options.length > most) bad(`needs 2 to ${most} options`);
      if (new Set(options.map((o) => o.id)).size !== options.length) bad("has the same option id twice");
      if (options.some((o) => !/^[a-z0-9-]{1,40}$/.test(o.id))) bad("option ids must be small letters, digits and -");
    };
    if (scene.type === "lesson") {
      if (scene.points.length < 1 || scene.points.length > 4) bad("needs 1 to 4 points");
      continue;
    }
    if (scene.type === "prompt") {
      if (!PROMPT_TYPES.includes(scene.prompt.type)) bad(`unknown prompt type "${scene.prompt.type}"`);
      if (prompts.has(scene.prompt.type)) bad(`has "${scene.prompt.type}" a second time`);
      prompts.add(scene.prompt.type);
      if (scene.prompt.options.length) checkOptions(scene.prompt.options, 6);
      continue;
    }
    if (!BACKGROUND_IDS.includes(scene.background)) bad(`unknown background "${scene.background}"`);

    const cast = scene.characters.map((c) => c.id);
    if (cast.length < 1 || cast.length > 3) bad("needs 1 to 3 characters");
    if (new Set(cast).size !== cast.length) bad("has the same character twice");
    for (const c of scene.characters) {
      if (!CHARACTER_IDS.includes(c.id)) bad(`unknown character "${c.id}"`);
      if (!POSES.includes(c.pose)) bad(`unknown pose "${c.pose}"`);
      if (c.enter !== undefined && !["left", "right"].includes(c.enter)) bad(`"enter" must be left or right`);
    }

    if (!scene.bubbles.length) bad("needs a speech bubble");
    for (const b of scene.bubbles) {
      if (b.speaker !== undefined && !cast.includes(b.speaker)) bad(`"${b.speaker}" speaks but isn't in the scene`);
      if (b.pose !== undefined && !POSES.includes(b.pose)) bad(`unknown pose "${b.pose}"`);
      for (const [lang, find] of Object.entries(texts)) {
        const words = wordCount(find(b.text) ?? "");
        if (words > MAX_BUBBLE_WORDS) bad(`"${b.text}" has ${words} words in ${lang} (at most ${MAX_BUBBLE_WORDS})`);
      }
    }

    if (scene.type === "choice") {
      const { no, options } = scene.choice;
      if (no !== ++choiceNo) bad(`choice "no" should be ${choiceNo}`);
      checkOptions(options, 4);
      if (!options.some((o) => o.best)) bad("needs a best option");
      if (options.some((o) => !o.best && !o.outcome)) bad("every option that isn't best needs an outcome");
    } else if (scene.type !== "story") bad("type must be story, choice, lesson or prompt");
    const book = scene.notebook;
    if (book?.type === "ticks" && (book.done > book.total || book.total > 6)) bad("has a notebook with too many ticks");
    if (book?.type === "counter" && (book.to > (book.of ?? 10) || (book.of ?? 0) > 10)) bad("has a notebook with too many dots");
    if (book?.type === "sign" && !["page", "slate", "dream"].includes(book.look)) bad(`unknown look "${book.look}"`);
    if (book?.from !== undefined && !scene.bubbles[book.from]) bad("the notebook appears after the last bubble");
  }
  for (const key of textKeys(chapter))
    for (const [lang, find] of Object.entries(texts)) if (!find(key)) out.push(`text "${key}" is missing in ${lang}`);
  for (const a of chapter.scenes.flatMap(audioNames)) if (a !== undefined && !/^[a-z0-9-]+$/.test(a)) out.push(`audio "${a}" must be small letters, digits and -`);
  return out;
}
