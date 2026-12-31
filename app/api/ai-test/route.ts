// Test route: GET /api/ai-test asks the AI for one encouraging sentence.
// Runs only on the server, so the API key never reaches the browser.
import { AI_MODEL, generateText, safeErrorMessage } from "@/lib/ai";

const TEST_PROMPT = "Reply with one encouraging sentence for a 14-year-old";

export async function GET() {
  try {
    const reply = await generateText(TEST_PROMPT);
    return Response.json({ ok: true, model: AI_MODEL, reply });
  } catch (err) {
    // Log only the (redacted) message, never the key or the raw error.
    console.error("[ai-test] AI call failed:", safeErrorMessage(err));
    return Response.json(
      { ok: false, error: "The AI call failed. Check the server logs." },
      { status: 502 },
    );
  }
}
