// Saves waiting to be sent. Each save is written to this phone's local storage BEFORE it is sent,
// and removed only after the server says it is in the database. So a dropped connection, a closed
// browser or an empty battery never loses progress: it is sent the next time.
//
// Kept per student, because classmates share phones: one student's work is only ever sent
// while that same student is signed in.
import { parseSave, type StorySave } from "./progress";

/** "refused": the server answered, but trying again soon can't help (signed out, someone else). */
export type SendResult = { ok: true; changed: boolean } | { ok: false; reason: "offline" | "paused" | "refused" };
export type Send = (studentId: string, chapter: number, save: StorySave) => Promise<SendResult>;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface OutboxState {
  /** Why something is still waiting; null when everything is sent or on its way. */
  waiting: "offline" | "paused" | "refused" | null;
  /** Goes up each time the server's points or completed chapters changed. */
  changes: number;
}

const CHAPTERS = [1, 2, 3, 4, 5];
const keyFor = (studentId: string, chapter: number) => `gsf.save.${studentId}.${chapter}`;

export function createOutbox(store: () => Store | null, send: Send, retryAfter = (fails: number) => Math.min(5000 * 2 ** (fails - 1), 60_000)) {
  // A copy in memory too: local storage can be full or switched off.
  const memory = new Map<string, string>();
  const listeners = new Set<() => void>();
  let state: OutboxState = { waiting: null, changes: 0 };
  let sending: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fails = 0;

  const set = (next: Partial<OutboxState>) => {
    state = { ...state, ...next };
    listeners.forEach((tell) => tell());
  };
  const read = (key: string): string | null => {
    try {
      return memory.get(key) ?? store()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };
  const remove = (key: string) => {
    memory.delete(key);
    try {
      store()?.removeItem(key);
    } catch {
      /* switched off: nothing was stored */
    }
  };

  function pending(studentId: string, chapter: number): StorySave | null {
    const raw = read(keyFor(studentId, chapter));
    if (!raw) return null;
    let save: StorySave | null = null;
    try {
      save = parseSave(JSON.parse(raw));
    } catch {
      /* not JSON */
    }
    if (!save) remove(keyFor(studentId, chapter)); // damaged: can't be read by anyone
    return save;
  }

  async function sendAll(studentId: string) {
    // Chapter 1 before chapter 2: the server opens chapters in order.
    for (const chapter of CHAPTERS) {
      for (;;) {
        const save = pending(studentId, chapter);
        if (!save) break;
        const key = keyFor(studentId, chapter);
        const raw = read(key);
        const result = await send(studentId, chapter, save).catch((): SendResult => ({ ok: false, reason: "offline" }));
        if (!result.ok) {
          fails++;
          set({ waiting: result.reason });
          if (result.reason !== "refused") timer = setTimeout(() => void flush(studentId), retryAfter(fails));
          return;
        }
        fails = 0;
        // A newer save may have been added while this one was on its way: then go round again.
        if (read(key) === raw) remove(key);
        if (result.changed) set({ changes: state.changes + 1 });
      }
    }
    if (state.waiting) set({ waiting: null });
  }

  /** Sends whatever is waiting. Calling it while it is already sending is fine. */
  function flush(studentId: string): Promise<void> {
    clearTimeout(timer);
    sending ??= sendAll(studentId).finally(() => {
      sending = null;
    });
    return sending;
  }

  return {
    /** The newest save replaces the one before it: each save holds the whole chapter so far. */
    put(studentId: string, chapter: number, save: StorySave) {
      const key = keyFor(studentId, chapter);
      const raw = JSON.stringify(save);
      memory.set(key, raw);
      try {
        store()?.setItem(key, raw);
      } catch {
        /* full or switched off: the copy in memory still gets sent */
      }
      void flush(studentId);
    },
    pending,
    flush,
    stop: () => clearTimeout(timer),
    getState: () => state,
    subscribe(tell: () => void) {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
  };
}

const TIMEOUT_MS = 15_000;

const post: Send = async (studentId, chapter, save) => {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const answer = await fetch("/student/save", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentId, chapter, save }),
      signal: abort.signal,
      keepalive: true, // still arrives if the student closes the page now
    });
    if (answer.ok) return { ok: true, changed: ((await answer.json()) as { changed: boolean }).changed };
    if (answer.status === 423) return { ok: false, reason: "paused" };
    return { ok: false, reason: answer.status >= 500 || answer.status === 429 ? "offline" : "refused" };
  } finally {
    clearTimeout(timer);
  }
};

/** The one outbox of this browser tab. */
export const outbox = createOutbox(() => (typeof window === "undefined" ? null : window.localStorage), post);
