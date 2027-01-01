// The format of content/chapters/ch<n>.json, and a check for mistakes in it (run by `npm test`).
//
// Every text value is a key into BOTH message files, like "story.ch1.home.papa1".
// Every audio value is a file name without ".mp3": public/audio/hi/<name>.mp3 and .../en/<name>.mp3.
// Names of files that exist are listed in content/audio.json; anything else is silently skipped.
import { POSES, type Pose } from "@/components/art/svg";

export const CHARACTER_IDS = ["jay", "didi", "papa", "ramesh-uncle", "salma-aunty", "arjun", "vikram-bhaiya", "neha-di", "dadi", "phone-mitra"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];
export const BACKGROUND_IDS = ["village-home", "market", "rooftop", "mela", "mobile-shop", "city-street", "incubator", "jay-room", "kitchen", "dadi-home", "showcase", "village-road"] as const;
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
  /** Only with a "shop" notebook: what its two counters show after this pick. */
  result?: ShopNumbers;
  /** Only with a "box" notebook: how full the business box is after this pick, 0 to 4. */
  box?: number;
}

/** One week of Jay's business. */
export interface ShopNumbers {
  customers: number;
  /** In rupees. */
  profit: number;
}
/** A line on the money board. `label` is a text key, `amount` is in rupees. */
export interface MoneyRow {
  label: string;
  amount: number;
}

export const SIGN_LOOKS = ["page", "slate", "dream", "kit", "banner", "phone"] as const;

/** Something laid over the picture: a page of Jay's notebook, his slate or his dream. */
export type Notebook = {
  /** Appears with this bubble (0 is the first). Left out: there from the start. */
  from?: number;
} & (
  /** A tick for each person asked; the newest one is drawn while the student watches. */
  | { type: "ticks"; done: number; total: number }
  /**
   * Counts to `to` (each one is a dot, 12 at most), out of `of` if that is given. `label` is a text key.
   * `start`: where it begins, 0 if left out. It can be higher than `to`: then the student sees it fall.
   */
  | { type: "counter"; start?: number; to: number; of?: number; label: string }
  /** A few words (`text` is a key): on a notebook page, on the slate, as the price of the big shop Jay dreams of, under his repair kit, on a shop's cloth banner, or as a message on his phone. */
  | { type: "sign"; look: (typeof SIGN_LOOKS)[number]; text: string }
  /**
   * The money board: money in and money out, with coin counters. The totals are added up from the rows.
   * `outFrom`: money out appears with this bubble. `profit`: a last line with "?", until the choice is solved.
   */
  | { type: "money"; in: MoneyRow[]; out: MoneyRow[]; outFrom?: number; profit?: boolean }
  /** Customers and profit in one week. Both counters move to the picked option's `result`. */
  | ({ type: "shop" } & ShopNumbers)
  /**
   * Jay's business box. Empty until the choice is solved, then it fills for this many weeks (4 at most).
   * `start`: how full it is before the choice. An option's `box` changes it.
   */
  | { type: "box"; start?: number; weeks: number; label: string }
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

export const JOB_IDS = ["developer", "designer", "marketer", "finance"] as const;
export type JobId = (typeof JOB_IDS)[number];
interface Line {
  text: string;
  audio?: string;
}
/** A card about a job: a picture of someone doing it, and three short lines (at most 15 words each). */
export interface JobScene extends SceneId {
  type: "job";
  /** Which picture to show. */
  job: JobId;
  title: Line;
  /** What the person does. */
  work: Line;
  /** Who did something like it in the story. */
  like: Line;
  /** A small thing the student can try. */
  start: Line;
}
export const jobLines = (scene: JobScene): Line[] => [scene.title, scene.work, scene.like, scene.start];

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
  /** A second list to pick from, below the first. Both picks are saved together: "farmers+under-20". */
  also?: { question: string; audio?: string; options: PromptOption[] };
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
export type Scene = StageScene | LessonScene | JobScene | PromptScene;
export const hasStage = (scene: Scene): scene is StageScene => scene.type === "story" || scene.type === "choice";

export const PROMPT_TEXT_MAX = 300;
/** The lists to pick from: none, one or two. */
export const pickLists = (prompt: Prompt): PromptOption[][] => [prompt.options, prompt.also?.options ?? []].filter((list) => list.length);
/** The line above the text box: some options ask something of their own. */
export const askFor = (prompt: Prompt, picks: string[]): string => pickLists(prompt).flatMap((list, i) => list.find((o) => o.id === picks[i])?.ask ?? [])[0] ?? prompt.ask;
/** One option id for each list, as they are saved in one column. Option ids never contain "+". */
export const joinPicks = (picks: string[]) => picks.join("+");
export const splitPicks = (option: string) => (option ? option.split("+") : []);
/** Does this answer need words, not only tapped options? */
export function needsText(prompt: Prompt, option: string): boolean {
  const lists = pickLists(prompt);
  return Boolean(prompt.write || !lists.length || splitPicks(option).some((id, i) => lists[i]?.find((o) => o.id === id)?.write));
}
export interface Chapter {
  chapter: number;
  scenes: Scene[];
}

export const MAX_BUBBLE_WORDS = 15;
/** "Hello, Jay!" is 2 words; a lone "-" or "।" isn't a word. */
export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const notebookKeys = (book: Notebook): string[] =>
  book.type === "counter" || book.type === "box" ? [book.label]
  : book.type === "sign" ? [book.text]
  : book.type === "money" ? [...book.in, ...book.out].map((row) => row.label)
  : [];

/** Every text key a chapter uses. */
export function textKeys(chapter: Chapter): string[] {
  return chapter.scenes.flatMap((s) => {
    if (s.type === "lesson") return s.points.map((p) => p.text);
    if (s.type === "job") return jobLines(s).map((l) => l.text);
    if (s.type === "prompt") {
      const { title, question, ask, options, also } = s.prompt;
      return [title, question, ask, ...(also ? [also.question] : []), ...[...options, ...(also?.options ?? [])].flatMap((o) => (o.ask ? [o.text, o.ask] : [o.text]))];
    }
    return [
      ...s.bubbles.map((b) => b.text),
      ...(s.notebook ? notebookKeys(s.notebook) : []),
      ...(s.type === "choice" ? s.choice.options.flatMap((o) => (o.outcome ? [o.text, o.outcome] : [o.text])) : []),
    ];
  });
}

/** Where a voice lies, without ".mp3" or ".json" (when each word is spoken). */
export const voiceFile = (locale: string, name: string) => `/audio/${locale}/${name}`;

/** Every voice of a scene, in the order of the story. */
export function audioNames(scene: Scene): (string | undefined)[] {
  if (scene.type === "lesson") return scene.points.map((p) => p.audio);
  if (scene.type === "job") return jobLines(scene).map((l) => l.audio);
  if (scene.type === "prompt") return [scene.prompt.audio, scene.prompt.also?.audio];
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
    const checkWords = (key: string) => {
      for (const [lang, find] of Object.entries(texts)) {
        const words = wordCount(find(key) ?? "");
        if (words > MAX_BUBBLE_WORDS) bad(`"${key}" has ${words} words in ${lang} (at most ${MAX_BUBBLE_WORDS})`);
      }
    };
    const checkOptions = (options: { id: string }[], most: number) => {
      if (options.length < 2 || options.length > most) bad(`needs 2 to ${most} options`);
      if (new Set(options.map((o) => o.id)).size !== options.length) bad("has the same option id twice");
      if (options.some((o) => !/^[a-z0-9-]{1,40}$/.test(o.id))) bad("option ids must be small letters, digits and -");
    };
    if (scene.type === "lesson") {
      if (scene.points.length < 1 || scene.points.length > 4) bad("needs 1 to 4 points");
      continue;
    }
    if (scene.type === "job") {
      if (!JOB_IDS.includes(scene.job)) bad(`unknown job "${scene.job}"`);
      for (const l of jobLines(scene)) checkWords(l.text);
      continue;
    }
    if (scene.type === "prompt") {
      if (!PROMPT_TYPES.includes(scene.prompt.type)) bad(`unknown prompt type "${scene.prompt.type}"`);
      if (prompts.has(scene.prompt.type)) bad(`has "${scene.prompt.type}" a second time`);
      prompts.add(scene.prompt.type);
      const lists = pickLists(scene.prompt);
      for (const list of lists) checkOptions(list, 6);
      if (scene.prompt.also && lists.length !== 2) bad("a second list needs options in the first one too");
      // The database takes 40 letters.
      if (joinPicks(lists.map((list) => list.map((o) => o.id).reduce((a, b) => (b.length > a.length ? b : a)))).length > 40) bad("the option ids are too long together");
      continue;
    }
    if (!BACKGROUND_IDS.includes(scene.background)) bad(`unknown background "${scene.background}"`);

    const cast = scene.characters.map((c) => c.id);
    if (cast.length < 1 || cast.length > 3) bad("needs 1 to 3 characters");
    if (cast.length > 2 && (scene.notebook?.type === "money" || scene.notebook?.type === "shop")) bad("has room for only 2 characters beside the board");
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
      checkWords(b.text);
    }

    if (scene.type === "choice") {
      const { no, options } = scene.choice;
      if (no !== ++choiceNo) bad(`choice "no" should be ${choiceNo}`);
      checkOptions(options, 4);
      if (!options.some((o) => o.best)) bad("needs a best option");
      if (options.some((o) => !o.best && !o.outcome)) bad("every option that isn't best needs an outcome");
    } else if (scene.type !== "story") bad("type must be story, choice, lesson, job or prompt");
    const book = scene.notebook;
    if (book?.type === "ticks" && (book.done > book.total || book.total > 6)) bad("has a notebook with too many ticks");
    if (book?.type === "counter" && Math.max(book.to, book.start ?? 0) > (book.of ?? 12)) bad("has a notebook with too many dots");
    if (book?.type === "sign" && !SIGN_LOOKS.includes(book.look)) bad(`unknown look "${book.look}"`);
    if (scene.type === "choice" && book?.type !== "box" && scene.choice.options.some((o) => o.box !== undefined)) bad('"box" in an option needs a "box" notebook');
    if (book?.type === "box" && (book.weeks < 1 || book.weeks > 4)) bad("has a box with too many weeks");
    if (book?.type === "money" && book.outFrom !== undefined && !scene.bubbles[book.outFrom]) bad("money out appears after the last bubble");
    if (scene.type === "choice" && (book?.type === "shop") !== scene.choice.options.every((o) => o.result)) bad('a "shop" notebook and "result" in every option belong together');
    if (book?.from !== undefined && !scene.bubbles[book.from]) bad("the notebook appears after the last bubble");
  }
  for (const key of textKeys(chapter))
    for (const [lang, find] of Object.entries(texts)) if (!find(key)) out.push(`text "${key}" is missing in ${lang}`);
  for (const a of chapter.scenes.flatMap(audioNames)) if (a !== undefined && !/^[a-z0-9-]+$/.test(a)) out.push(`audio "${a}" must be small letters, digits and -`);
  return out;
}
