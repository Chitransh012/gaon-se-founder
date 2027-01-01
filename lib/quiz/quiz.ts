// The quiz: the same three questions before Chapter 1 and after Chapter 5 (content/quiz.json).
// This file is for the phone and the server. The right answers are in score.ts, on the server only.
import questions from "@/content/quiz.json";
import { cleanText } from "@/lib/story/progress";

export const PHASES = ["before", "after"] as const;
export type Phase = (typeof PHASES)[number];
export const phaseOf = (input: unknown): Phase | undefined => PHASES.find((phase) => phase === input);

interface Line {
  /** A key into the message files. */
  text: string;
  audio: string;
}
export interface QuizQuestion extends Line {
  id: keyof QuizAnswers;
  type: "text" | "number" | "pick";
  options?: (Line & { id: string })[];
}
export const QUESTIONS = questions as QuizQuestion[];
export const quizLines = QUESTIONS.flatMap((q): Line[] => [q, ...(q.options ?? [])]);

export interface QuizAnswers {
  earn: string;
  pen: number;
  problem: string;
}

/** Digits from the number box, also Hindi ones (३). Null: not a whole number. */
export function toNumber(text: string): number | null {
  const digits = text.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).trim();
  return /^\d{1,6}$/.test(digits) ? Number(digits) : null;
}

/** Checks answers that came over the internet. Null: not a full set of answers. */
export function parseAnswers(input: unknown): QuizAnswers | null {
  const { earn, pen, problem } = (input ?? {}) as Record<string, unknown>;
  if (typeof earn !== "string" || typeof pen !== "number" || typeof problem !== "string") return null;
  const words = cleanText(earn);
  if (!words || toNumber(String(pen)) === null) return null;
  if (!QUESTIONS.some((q) => q.options?.some((o) => o.id === problem))) return null;
  return { earn: words, pen, problem };
}
