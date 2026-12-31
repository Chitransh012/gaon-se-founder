// Safety layer for every AI call: wrap each call in runSafely().
//
//   1. Before sending: mask phone numbers, Aadhaar-style numbers and emails.
//      Names are NEVER masked ("Ramesh Uncle" is a story character).
//   2. Before sending: block the answer if it has a word from lib/abusive-words.ts.
//   3. The AI provider's own filters run (see lib/ai.ts for Gemini's settings).
//   4. After the reply: if the model blocked it, or the reply fails the same
//      checks, return a fixed friendly message instead.
//   5. Report which checks fired, so they can be stored later.
//
// This file holds no secrets and no provider code, so it is safe to unit test.
import { ABUSIVE_WORDS } from "./abusive-words";

/** Which check fired. An empty list means every check passed. */
export type SafetyCheck =
  | "masked" // personal details were masked before sending
  | "blocked_input" // the answer had an abusive word: the AI was not called
  | "blocked_by_model" // the AI provider's own safety filter blocked it
  | "blocked_output"; // the reply had personal details or an abusive word

/** Shown instead of anything blocked. Bilingual, kind, and blames no one. */
export const FRIENDLY_FALLBACK =
  "Chalo, apni kahani ko achha aur surakshit rakhte hain. Apna idea kisi aur tareeke se batao! " +
  "Let's keep our story kind and safe. Try telling your idea in a different way!";

/** What lib/ai.ts gives back, whatever the provider. */
export interface ModelReply {
  text: string;
  blockedByModel: boolean;
  blockReason?: string;
}

export interface SafeAIResult {
  /** True when `reply` is the model's own reply. */
  ok: boolean;
  /** The model's reply, or FRIENDLY_FALLBACK. */
  reply: string;
  /** Every check that fired, in the order it fired. */
  checks: SafetyCheck[];
}

// ---------------------------------------------------------------------------
// 1. Masking personal details
// ---------------------------------------------------------------------------
// Built with new RegExp(...) because lookbehind needs ES2018 and this
// project's tsconfig targets ES2017 (it only affects type checking).

/** Emails. Run first, so digits inside an email aren't taken for a phone. */
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

/**
 * Indian mobile numbers: 10 digits starting 6-9, optionally after +91 / 91 /
 * 0091 / 0, with optional spaces or dashes anywhere between digits.
 * Examples: 9876543210, +91 98765 43210, 98765-43210, 09876543210.
 */
const PHONE = new RegExp(
  String.raw`(?<![\d+])(?:(?:\+|00)?91[\s-]?|0)?[6-9](?:[\s-]?\d){9}(?!\d)`,
  "g",
);

/** 12-digit Aadhaar-style numbers: 234567890123 or 2345 6789 0123 / 2345-6789-0123. */
const AADHAAR = new RegExp(String.raw`(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)`, "g");

export interface MaskResult {
  text: string;
  found: { email: number; phone: number; aadhaar: number };
  /** True if anything was masked. */
  masked: boolean;
}

/** Replace emails, mobile numbers and Aadhaar-style numbers with placeholders. */
export function maskPersonalDetails(input: string): MaskResult {
  const found = { email: 0, phone: 0, aadhaar: 0 };
  const text = input
    .replace(EMAIL, () => (found.email++, "[EMAIL]"))
    .replace(PHONE, () => (found.phone++, "[PHONE]"))
    .replace(AADHAAR, () => (found.aadhaar++, "[AADHAAR]"));
  return { text, found, masked: found.email + found.phone + found.aadhaar > 0 };
}

// ---------------------------------------------------------------------------
// 2. Abusive words (English, Hindi in Devanagari, Hinglish in Roman letters)
// ---------------------------------------------------------------------------

/** Lower-case and Unicode-normalise, so both spellings of a letter match. */
function normalise(text: string): string {
  return text.normalize("NFC").toLowerCase();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * One regex for the whole list. Whole words only: a match may not touch a
 * letter, vowel sign (Devanagari matra) or digit on either side, so "randi"
 * does not match "Randhir" and "गांड" does not match "गाँव".
 */
const ABUSIVE = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{N}])(?:` +
    [...new Set(ABUSIVE_WORDS.map(normalise))]
      .sort((a, b) => b.length - a.length)
      .map((w) => escapeRegExp(w).replace(/\s+/g, String.raw`\s+`))
      .join("|") +
    String.raw`)(?![\p{L}\p{M}\p{N}])`,
  "gu",
);

/** The abusive words found in the text (lower case, no repeats). */
export function findAbusiveWords(text: string): string[] {
  return [...new Set(normalise(text).match(ABUSIVE) ?? [])];
}

/** True if the text has personal details or an abusive word. */
export function failsTextChecks(text: string): boolean {
  return maskPersonalDetails(text).masked || findAbusiveWords(text).length > 0;
}

// ---------------------------------------------------------------------------
// The wrapper every AI call goes through
// ---------------------------------------------------------------------------

/**
 * Run one AI call safely.
 * @param studentText  what the student wrote (any language)
 * @param buildPrompt  turns the MASKED student text into the full prompt
 * @param generate     the AI call (lib/ai.ts generateText in the app; a fake in tests)
 */
export async function runSafely(
  studentText: string,
  buildPrompt: (maskedText: string) => string,
  generate: (prompt: string) => Promise<ModelReply>,
): Promise<SafeAIResult> {
  const checks: SafetyCheck[] = [];
  const blocked = (check: SafetyCheck): SafeAIResult => ({
    ok: false,
    reply: FRIENDLY_FALLBACK,
    checks: [...checks, check],
  });

  // 1. Mask personal details.
  const mask = maskPersonalDetails(studentText);
  if (mask.masked) checks.push("masked");

  // 2. Block abusive input before anything is sent.
  if (findAbusiveWords(mask.text).length > 0) return blocked("blocked_input");

  // 3. The AI call, with the provider's own filters.
  const result = await generate(buildPrompt(mask.text));
  if (result.blockedByModel) return blocked("blocked_by_model");

  // 4. Check the reply with the same rules.
  if (failsTextChecks(result.text)) return blocked("blocked_output");

  return { ok: true, reply: result.text, checks };
}
