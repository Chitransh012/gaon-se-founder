// The rules for a student's progress in one chapter. Used by the phone (to resume, also from a
// save that hasn't been sent yet) and by the server (which never trusts the phone's points).
import { needsText, pickLists, PROMPT_TEXT_MAX, PROMPT_TYPES, splitPicks, type Chapter, type ChoiceScene, type Prompt, type PromptType } from "./format";

export const POINTS_PER_CHOICE = 10;
const MAX_TRIES = 1000;

export interface Pick {
  first: string;
  final: string;
  tries: number;
}

/** A student's answer to a prompt: a tapped option, their own words, or both. */
export interface Answer {
  /** Empty when the prompt has no options to tap. Two lists to pick from: both ids, like "farmers+under-20". */
  option: string;
  text: string;
  /** The language the game was in. The words can be Hindi, English or Hinglish. */
  language: "hi" | "en";
}

/** What the phone sends. The points aren't in it: the server works them out from the choices. */
export interface StorySave {
  /** The scene to open next time (saved as last_scene). */
  lastScene: string | null;
  completed: boolean;
  /** By choice number. */
  choices: Record<string, Pick>;
  prompts: Partial<Record<PromptType, Answer>>;
}
export interface StoryProgress extends StorySave {
  points: number;
}

export const NEW_STORY: StoryProgress = { lastScene: null, completed: false, choices: {}, prompts: {}, points: 0 };

const isBest = (scene: ChoiceScene, id: string) => scene.choice.options.some((o) => o.id === id && o.best);

/** One line of plain text: no control characters or broken emoji, which the database refuses. */
export const cleanText = (text: string) =>
  [...text.replace(/\p{Cs}/gu, "").replace(/[\p{Cc}\s]+/gu, " ").trim()].slice(0, PROMPT_TEXT_MAX).join("").trim();

/** Is this a full answer to this prompt? */
export function isAnswered(prompt: Prompt, answer: Answer | undefined): answer is Answer {
  if (!answer) return false;
  const lists = pickLists(prompt);
  const picks = splitPicks(answer.option);
  return picks.length === lists.length && lists.every((list, i) => list.some((o) => o.id === picks[i])) && (answer.text !== "" || !needsText(prompt, answer.option));
}

/** A student's pick, added to their earlier ones for this choice. */
export const addPick = (before: Pick | undefined, option: string): Pick =>
  before ? { ...before, final: option, tries: Math.min(before.tries + 1, MAX_TRIES) } : { first: option, final: option, tries: 1 };

/**
 * Adds a save to what is already stored. It only ever moves forward, so sending the same save
 * twice, or an old one late, changes nothing:
 * - the first pick never changes, and a choice solved with a best option stays solved;
 * - nobody gets past a choice that isn't solved, and each solved choice counts 10 points once;
 * - nobody gets past a prompt that isn't answered, and the first answer stays;
 * - a completed chapter is final (playing it again changes nothing).
 */
export function mergeStory(chapter: Chapter, stored: StoryProgress, save: StorySave): StoryProgress {
  if (stored.completed) return stored;
  const choices = { ...stored.choices };
  const prompts = { ...stored.prompts };
  const { scenes } = chapter;
  let solved = 0;
  let furthest = scenes.length;

  scenes.forEach((scene, i) => {
    if (scene.type === "prompt") {
      const { type } = scene.prompt;
      if (!prompts[type] && isAnswered(scene.prompt, save.prompts[type])) prompts[type] = save.prompts[type];
      if (!prompts[type]) furthest = Math.min(furthest, i);
      return;
    }
    if (scene.type !== "choice") return;
    const no = scene.choice.no;
    const known = (id: string) => scene.choice.options.some((o) => o.id === id);
    const mine = choices[no];
    const sent = save.choices[no];
    if (sent && known(sent.first) && known(sent.final)) {
      if (!mine) choices[no] = sent;
      else if (!isBest(scene, mine.final)) {
        const newer = isBest(scene, sent.final) || sent.tries >= mine.tries;
        choices[no] = { first: mine.first, final: newer ? sent.final : mine.final, tries: Math.max(mine.tries, sent.tries) };
      }
    }
    if (choices[no] && isBest(scene, choices[no].final)) solved++;
    else furthest = Math.min(furthest, i);
  });

  const at = (id: string | null) => scenes.findIndex((s) => s.id === id);
  const scene = Math.min(Math.max(at(stored.lastScene), at(save.lastScene), 0), furthest, scenes.length - 1);
  const completed = save.completed && furthest === scenes.length;
  return {
    choices,
    prompts,
    completed,
    lastScene: scenes[completed ? scenes.length - 1 : scene].id,
    points: Math.max(stored.points, solved * POINTS_PER_CHOICE),
  };
}

/** Checks a save that came over the internet or out of local storage. Null: not one of ours. */
export function parseSave(input: unknown): StorySave | null {
  if (typeof input !== "object" || input === null) return null;
  const { lastScene, completed, choices, prompts = {} } = input as Record<string, unknown>;
  const short = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 40;
  if (lastScene !== null && !short(lastScene)) return null;
  if (typeof completed !== "boolean" || typeof choices !== "object" || choices === null || Array.isArray(choices)) return null;
  const clean: Record<string, Pick> = {};
  const entries = Object.entries(choices);
  if (entries.length > 50) return null;
  for (const [no, pick] of entries) {
    const { first, final, tries } = (pick ?? {}) as Record<string, unknown>;
    if (!/^[1-9]\d?$/.test(no) || !short(first) || !short(final)) return null;
    if (!Number.isInteger(tries) || (tries as number) < 1 || (tries as number) > MAX_TRIES) return null;
    clean[no] = { first, final, tries: tries as number };
  }
  if (typeof prompts !== "object" || prompts === null) return null;
  const answers: StorySave["prompts"] = {};
  for (const type of PROMPT_TYPES) {
    const answer = (prompts as Record<string, unknown>)[type];
    if (answer === undefined) continue;
    const { option, text, language } = (answer ?? {}) as Record<string, unknown>;
    if ((option !== "" && !short(option)) || typeof text !== "string" || (language !== "hi" && language !== "en")) return null;
    answers[type] = { option, text: cleanText(text), language };
  }
  return { lastScene: lastScene as string | null, completed, choices: clean, prompts: answers };
}

/** Chapters open one by one: the first one that isn't completed (6 when all five are). */
export function openChapter(completed: Iterable<number>): number {
  const done = new Set(completed);
  let n = 1;
  while (done.has(n)) n++;
  return n;
}
