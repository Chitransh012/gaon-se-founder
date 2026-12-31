// Every AI call in this app goes through this file, so the provider can be
// swapped later by changing only this module.
// "server-only" makes the build fail if browser code ever imports this file,
// so the API key can never end up in the browser.
import "server-only";
import { GoogleGenAI } from "@google/genai";

/** The one place the model name lives. Gemini 3.5 Flash-Lite (stable). */
export const AI_MODEL = "gemini-3.5-flash-lite";

/** Upper limit on reply length; you pay only for the tokens actually used. */
const MAX_OUTPUT_TOKENS = 1024;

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

/** Send a text prompt and get the model's text reply. */
export async function generateText(prompt: string): Promise<string> {
  const response = await getClient().models.generateContent({
    model: AI_MODEL,
    contents: prompt,
    config: { maxOutputTokens: MAX_OUTPUT_TOKENS },
  });

  const text = response.text?.trim();
  if (!text) {
    const reason = response.candidates?.[0]?.finishReason ?? "unknown";
    throw new Error(`The model returned an empty reply (finishReason: ${reason})`);
  }
  return text;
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
