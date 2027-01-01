// Every AI call in this app goes through this file, so the provider can be
// swapped later by changing only this module. Wrap calls in runSafely()
// from lib/safety.ts.
// "server-only" makes the build fail if browser code ever imports this file,
// so the API key can never end up in the browser.
import "server-only";
import {
  ApiError,
  FinishReason,
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  ThinkingLevel,
  Type,
  type SafetySetting,
  type Schema,
} from "@google/genai";
import { claimAiCall, claimReportCall, type Claim } from "@/lib/coach/records";
import type { ModelReply } from "@/lib/safety";

/** The one place the model name lives. Gemini 3.5 Flash-Lite (stable). */
export const AI_MODEL = "gemini-3.5-flash-lite";

/** Upper limit on reply length (the model's short "thinking" counts too). */
const MAX_OUTPUT_TOKENS = 300;

/** Nobody waits longer than this for the AI. */
const TIMEOUT_MS = 15_000;

/** A reply with a shape (the class report) is longer. The hosting stops every request after 60 seconds. */
const LONG = { maxOutputTokens: 4000, timeoutMs: 40_000 };

/**
 * Gemini's own filters, for every text harm category. They understand Hindi. Medium, not the strictest
 * level: that one stopped good ideas (selling pickles: "harassment, low"), and our masking and word
 * list (lib/safety.ts) have already run.
 */
const SAFETY_SETTINGS: SafetySetting[] = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE }));

/** Finish reasons that mean Gemini's filters stopped the reply. */
const BLOCKING_FINISH_REASONS: ReadonlySet<string> = new Set([
  FinishReason.SAFETY,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.BLOCKLIST,
  FinishReason.SPII, // sensitive personal information
]);

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  // Stored as an Amplify secret; only server code can read it.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set on the server");
  }
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

/** The parts of a Gemini response this app reads. */
export interface GeminiResponseLike {
  text?: string;
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string }[];
}

/** The app's own limit is reached: the AI was not called. */
export class AiLimitError extends Error {
  constructor(readonly limit: Exclude<Claim, "ok">) {
    super(limit);
  }
}

/** Why a call failed, in one word. Never the message of an unknown error: it could quote the request. */
export function failureReason(err: unknown): string {
  if (err instanceof AiLimitError) return err.limit;
  if (err instanceof ApiError) return `http_${err.status}`; // 429: Google's own limit
  if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) return "timeout";
  return err instanceof Error ? err.name : "unknown";
}

/**
 * Turn a Gemini response into the provider-neutral ModelReply.
 * Blocked when Gemini refused the prompt (promptFeedback.blockReason) or
 * stopped the reply for safety (a blocking finishReason).
 */
export function toModelReply(response: GeminiResponseLike): ModelReply {
  const promptBlock = response.promptFeedback?.blockReason;
  if (promptBlock && promptBlock !== "BLOCKED_REASON_UNSPECIFIED") {
    return { text: "", blockedByModel: true, blockReason: `prompt:${promptBlock}` };
  }
  const finish = response.candidates?.[0]?.finishReason;
  if (finish && BLOCKING_FINISH_REASONS.has(finish)) {
    return { text: "", blockedByModel: true, blockReason: `reply:${finish}` };
  }
  if (finish === FinishReason.MAX_TOKENS) throw new Error("The reply was cut off (MAX_TOKENS)");
  const text = response.text?.trim() ?? "";
  if (!text) {
    throw new Error(`The model returned an empty reply (finishReason: ${finish ?? "unknown"})`);
  }
  return { text, blockedByModel: false };
}

/** The shape of a JSON reply, in our own words so that no other file depends on the provider. Every field is required. */
export type JsonShape =
  | { type: "string"; description: string }
  | { type: "list"; of: JsonShape; max: number }
  | { type: "object"; fields: Record<string, JsonShape> };

/** Gemini's own way to say it (responseSchema). */
export function toSchema(shape: JsonShape): Schema {
  if (shape.type === "string") return { type: Type.STRING, description: shape.description };
  if (shape.type === "list") return { type: Type.ARRAY, items: toSchema(shape.of), maxItems: String(shape.max) };
  const names = Object.keys(shape.fields);
  return { type: Type.OBJECT, properties: Object.fromEntries(names.map((n) => [n, toSchema(shape.fields[n])])), required: names, propertyOrdering: names };
}

export interface GenerateOptions {
  /** Who the call counts for: a student's id, or a room (its class report). */
  countFor: string | { room: string; teacherLimit: number | null };
  /** Try once more, after a second, when Google is overloaded. */
  retryWhenBusy?: boolean;
  /** The rules for the AI, kept apart from what the student wrote. */
  system?: string;
  /** The reply must be JSON with exactly this one field, true or false. Still check it: a reply can be cut off. */
  yesNoField?: string;
  /** The reply must be JSON in this shape, and may be long. Still check it. */
  shape?: JsonShape;
}

/** Google is busy or overloaded, and says so: a moment later it may work. Never 429: that is a limit, and trying again makes it worse. */
export const isBusy = (err: unknown) => err instanceof ApiError && [502, 503, 504].includes(err.status);
const RETRY_AFTER_MS = 1000;

/**
 * Send a text prompt to the AI with Gemini's safety filters on. Every call is counted first, so
 * no part of the app can go past the daily limits. It throws at a limit, on an error and after
 * 15 seconds (40 with a shape), a second try included. The log gets numbers only, never the prompt, the reply or the key.
 */
export async function generateText(prompt: string, options: GenerateOptions): Promise<ModelReply> {
  const { countFor, shape, retryWhenBusy } = options;
  const signal = AbortSignal.timeout(shape ? LONG.timeoutMs : TIMEOUT_MS);
  try {
    return await callOnce(prompt, options, signal, () => (typeof countFor === "object" ? claimReportCall(countFor.room, countFor.teacherLimit) : claimAiCall(countFor)));
  } catch (err) {
    if (!retryWhenBusy || !isBusy(err)) throw err;
    await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
    // Counted for the whole app, but not for the student: a busy Google must not use up their day.
    return callOnce(prompt, options, signal, () => claimAiCall(null));
  }
}

async function callOnce(prompt: string, { system, yesNoField, shape }: GenerateOptions, abortSignal: AbortSignal, count: () => Promise<Claim>): Promise<ModelReply> {
  const started = Date.now();
  const log = (fields: object) => console.info(JSON.stringify({ event: "ai_call", model: AI_MODEL, ms: Date.now() - started, ...fields }));
  try {
    const claim = await count();
    if (claim !== "ok") throw new AiLimitError(claim);
    const response = await getClient().models.generateContent({
      model: AI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: system,
        maxOutputTokens: shape ? LONG.maxOutputTokens : MAX_OUTPUT_TOKENS,
        ...(shape && { responseMimeType: "application/json", responseSchema: toSchema(shape) }),
        ...(yesNoField && {
          responseMimeType: "application/json",
          responseSchema: { type: Type.OBJECT, properties: { [yesNoField]: { type: Type.BOOLEAN } }, required: [yesNoField] },
        }),
        safetySettings: SAFETY_SETTINGS,
        // The lowest level there is: short replies need no long thinking, and students are waiting.
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        abortSignal,
        // No "retryOptions": those retries would be calls that our counter doesn't know about. See retryWhenBusy.
      },
    });
    const usage = response.usageMetadata;
    log({
      result: response.promptFeedback?.blockReason ?? response.candidates?.[0]?.finishReason ?? "none",
      // Google's filter ratings above "negligible", by name only.
      flags: [...(response.promptFeedback?.safetyRatings ?? []), ...(response.candidates?.[0]?.safetyRatings ?? [])].filter((r) => r.blocked || (r.probability && r.probability !== "NEGLIGIBLE")).map((r) => `${r.category}:${r.probability}`),
      promptTokens: usage?.promptTokenCount ?? 0,
      replyTokens: usage?.candidatesTokenCount ?? 0,
      thinkingTokens: usage?.thoughtsTokenCount ?? 0,
      totalTokens: usage?.totalTokenCount ?? 0,
    });
    return toModelReply(response);
  } catch (err) {
    log({ failed: failureReason(err) });
    throw err;
  }
}
