// My Founder Plan and the three missions, made from the student's "founder_plan" answers in
// chapters 1 to 5. Everything here is fixed rules and fixed sentences, no AI: the picks choose a whole
// sentence, and the student's own words are quoted beside it. So the plan always reads well, even if an
// answer is one word or can't be shown.
import { findAbusiveWords, maskPersonalDetails, type SafetyCheck } from "@/lib/safety";
import { splitPicks } from "@/lib/story/format";
import type { StoredAnswer } from "@/lib/story/store";
import { line, type Line } from "./lines";

const PROBLEMS = ["water", "transport", "phone", "money", "other"] as const;
const CUSTOMERS = ["families", "shopkeepers", "students", "farmers", "others"] as const;
const PRICES = ["free", "under-20", "rs-20-100", "over-100"] as const;
const JOBS = ["developer", "designer", "marketer", "finance", "founder", "other"] as const;

/** Stored as founder_plans.plan. `words`: their own, safe to show, or null. */
export interface FounderPlan {
  problem: { pick: (typeof PROBLEMS)[number]; words: string | null };
  step: { words: string | null };
  price: { who: (typeof CUSTOMERS)[number]; howMuch: (typeof PRICES)[number] | null; words: string | null };
  backup: { words: string | null };
  dream: { job: (typeof JOBS)[number]; words: string | null };
}

/** The AI's two lines. `lines` null: no AI reply, so the plan shows the fixed ones, in any language. */
export interface PlanSummary {
  lines: [string, string] | null;
  checks: SafetyCheck[];
}

/** A pick from the list; anything else (an old or missing answer) is the last one, "something else". */
const known = <T extends string>(list: readonly T[], pick: string | undefined): T => list.find((id) => id === pick) ?? list[list.length - 1];

/**
 * The plan can be read out in class, and will be seen by the teacher: no phone numbers or emails, and no rude
 * words. Null when nothing readable is left. The answer itself stays as it was written.
 */
export function wordsToShow(text: string | null | undefined): string | null {
  const words = maskPersonalDetails(text ?? "").text.replace(/\[(PHONE|EMAIL|AADHAAR)\]/g, "…").trim();
  return /\p{L}.*\p{L}/u.test(words) && !findAbusiveWords(words).length ? words : null;
}

export function buildPlan(answers: Pick<StoredAnswer, "chapter" | "prompt_type" | "picked_option" | "text">[]): FounderPlan {
  const of = (chapter: number) => {
    const answer = answers.find((a) => a.chapter === chapter && a.prompt_type === "founder_plan");
    return { picks: splitPicks(answer?.picked_option ?? ""), words: wordsToShow(answer?.text) };
  };
  const [problem, step, price, backup, dream] = [1, 2, 3, 4, 5].map(of);
  return {
    problem: { pick: known(PROBLEMS, problem.picks[0]), words: problem.words },
    step: { words: step.words },
    price: { who: known(CUSTOMERS, price.picks[0]), howMuch: PRICES.find((id) => id === price.picks[1]) ?? null, words: price.words },
    backup: { words: backup.words },
    dream: { job: known(JOBS, dream.picks[0]), words: dream.words },
  };
}

// ---------- the texts ----------
export interface PlanRow {
  id: keyof FounderPlan;
  label: Line;
  sentences: Line[];
  /** `label`: a key under ending.words, saying what the words are about. */
  quote: { label: "own" | "who" | "why" | "future"; words: string } | null;
}

/** The five parts of the card. */
export function planRows(plan: FounderPlan): PlanRow[] {
  const row = (id: keyof FounderPlan, sentences: string[], label: NonNullable<PlanRow["quote"]>["label"]): PlanRow => {
    const { words } = plan[id];
    return { id, label: line(`plan.${id}.label`), sentences: sentences.map((s) => line(`plan.${id}.${s}`)), quote: words ? { label, words } : null };
  };
  const { problem, price, dream } = plan;
  return [
    // With "something else", the story asked for more than one thing in the same box: "In my words".
    row("problem", [problem.pick], problem.pick === "other" ? "own" : "who"),
    row("step", ["text"], "own"),
    row("price", [price.who, ...(price.howMuch ? [price.howMuch] : [])], price.who === "others" ? "own" : "why"),
    row("backup", ["text"], "own"),
    row("dream", [dream.job], dream.job === "other" ? "own" : "future"),
  ];
}

// ---------- missions ----------
type Slot = "problem" | "step" | "backup" | "dream";
/** Each mission, and which of the student's answers is written into it. */
export const MISSIONS = {
  water: "problem", transport: "problem", phone: "problem", money: "problem", other: "problem",
  developer: "step", designer: "step", marketer: "step", finance: "step", founder: "step", job: "dream",
  price: "step", backup: "backup",
} as const satisfies Record<string, Slot>;
export type MissionId = keyof typeof MISSIONS;

/** One about their problem, one like the job they want to try, one about the price or plan B. */
export const pickMissions = ({ problem, price, dream }: FounderPlan): MissionId[] => [
  problem.pick,
  dream.job === "other" ? "job" : dream.job,
  price.howMuch === "free" ? "price" : "backup",
];

export interface Mission {
  id: MissionId;
  title: Line;
  lead: Line;
  /** Their own words, or null: then the page shows ending.noWords.<slot>. */
  words: string | null;
  slot: Slot;
  then: Line;
}
const MISSION_WORDS_MAX = 100;

/** Long answers are cut after a whole word. */
export function shorten(words: string, max = MISSION_WORDS_MAX): string {
  const letters = [...words];
  if (letters.length <= max) return words;
  const cut = letters.slice(0, max).join("");
  return `${cut.slice(0, cut.lastIndexOf(" ") > max / 2 ? cut.lastIndexOf(" ") : undefined).replace(/[\s,.;:।-]+$/u, "")}…`;
}

export const fillMissions = (ids: MissionId[], plan: FounderPlan): Mission[] =>
  ids.map((id) => {
    const slot = MISSIONS[id];
    const { words } = plan[slot];
    return { id, title: line(`missions.${id}.title`), lead: line(`missions.${id}.lead`), words: words && shorten(words), slot, then: line(`missions.${id}.then`) };
  });
