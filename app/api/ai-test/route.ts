// Test route: POST /api/ai-test with a student answer; it goes through the
// safety layer and the AI replies with one encouraging sentence.
//
// Locked: a request must send the header  x-test-secret: <TEST_SECRET>
// (the value is in .env.local locally and an Amplify secret when deployed).
// Without it nothing runs, so strangers can't use the route or your AI quota.
// Runs only on the server, so no key or secret reaches the browser.
import { timingSafeEqual } from "node:crypto";
import { AI_MODEL, generateText, safeErrorMessage } from "@/lib/ai";
import { runSafely } from "@/lib/safety";

const MAX_ANSWER_LENGTH = 2000;

function buildPrompt(maskedAnswer: string): string {
  return [
    "You are a kind mentor in a story game that teaches founder thinking to",
    "students aged 12 to 16 in Indian villages and slums.",
    "A student wrote this answer:",
    '"""',
    maskedAnswer,
    '"""',
    "Reply with one short, encouraging sentence about their answer, in the same",
    "language they used (Hindi, English or Hinglish).",
  ].join("\n");
}

/** Constant-time comparison, so the secret can't be guessed from timing. */
function hasValidTestSecret(request: Request): boolean {
  const expected = process.env.TEST_SECRET;
  const given = request.headers.get("x-test-secret");
  if (!expected || !given) return false; // no secret configured: always refuse
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!hasValidTestSecret(request)) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let answer: unknown;
  try {
    ({ answer } = await request.json());
  } catch {
    return Response.json({ ok: false, error: 'Send JSON like {"answer": "..."}' }, { status: 400 });
  }
  if (typeof answer !== "string" || !answer.trim() || answer.length > MAX_ANSWER_LENGTH) {
    return Response.json(
      { ok: false, error: `"answer" must be text of 1 to ${MAX_ANSWER_LENGTH} characters` },
      { status: 400 },
    );
  }

  try {
    const result = await runSafely(answer, buildPrompt, (prompt) => generateText(prompt, { countFor: null }));
    // result.checks says which check fired: masked, blocked_input,
    // blocked_by_model or blocked_output (empty = all passed).
    return Response.json({ ...result, model: AI_MODEL });
  } catch (err) {
    // Log only the (redacted) message, never the key, secret or raw error.
    console.error("[ai-test] AI call failed:", safeErrorMessage(err));
    return Response.json(
      { ok: false, error: "The AI call failed. Check the server logs." },
      { status: 502 },
    );
  }
}
