// Every AI call in this app goes through this file, so the provider can be
// swapped later by changing only this module. Wrap calls in runSafely()
// from lib/safety.ts.
// "server-only" makes the build fail if browser code ever imports this file,
// so the API key can never end up in the browser.
import "server-only";
import {
  FinishReason,
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  type SafetySetting,
} from "@google/genai";
import type { ModelReply } from "@/lib/safety";

/** The one place the model name lives. Gemini 3.5 Flash-Lite (stable). */
export const AI_MODEL = "gemini-3.5-flash-lite";

/** Upper limit on reply length; you pay only for the tokens actually used. */
const MAX_OUTPUT_TOKENS = 1024;

/** Strictest level for every text harm category. Gemini's filters understand Hindi. */
const SAFETY_SETTINGS: SafetySetting[] = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE }));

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
  const text = response.text?.trim() ?? "";
  if (!text) {
    throw new Error(`The model returned an empty reply (finishReason: ${finish ?? "unknown"})`);
  }
  return { text, blockedByModel: false };
}

/** Send a text prompt to the AI with the strictest safety settings. */
export async function generateText(prompt: string): Promise<ModelReply> {
  const response = await getClient().models.generateContent({
    model: AI_MODEL,
    contents: prompt,
    config: { maxOutputTokens: MAX_OUTPUT_TOKENS, safetySettings: SAFETY_SETTINGS },
  });
  return toModelReply(response);
}

/**
 * An error message that is safe to log: if the API key ever appears in it,
 * it is replaced. Log this, never the raw error object.
 */
export function safeErrorMessage(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const apiKey = process.env.GEMINI_API_KEY;
  return apiKey ? message.split(apiKey).join("[REDACTED]") : message;
}
