// The phone's side of the coach: wait until the answer is saved, then ask for a reply to it.
import type { PromptType } from "./format";
import { outbox } from "./outbox";

// A little longer than the server needs at most (15 s for the AI, plus the database).
const TIMEOUT_MS = 25_000;

/** The reply, or null if the coach can't be reached (no internet, or the room is paused). Never throws. */
export async function askCoach(studentId: string, chapter: number, type: PromptType): Promise<string | null> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    // Twice: the first may be a save that was already on its way when the answer was added.
    for (let i = 0; i < 2 && outbox.pending(studentId, chapter); i++) await outbox.flush(studentId);
    if (outbox.pending(studentId, chapter)) return null;
    const answer = await fetch("/api/coach", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentId, chapter, type }),
      signal: abort.signal,
    });
    return answer.ok ? ((await answer.json()) as { reply: string }).reply : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
