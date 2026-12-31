// The student join form's rules, shared by the browser and the server. No secrets here.
// The server checks everything again (lib/students/accounts.ts): the browser can't be trusted.

/** Stored in students.avatar. The drawings are in components/student/pictures.tsx. */
export const AVATARS = ["bird", "cat", "dog", "rabbit", "fish", "turtle", "squirrel", "flower"] as const;
export type AvatarName = (typeof AVATARS)[number];
export const isAvatar = (v: unknown): v is AvatarName => (AVATARS as readonly unknown[]).includes(v);

/**
 * The 9 PIN pictures. A PIN is kept as digits: picture 1 is "1", and so on. NEVER reorder or
 * replace these: a student who chose "sun" must still find "sun" in the same place.
 */
export const PIN_PICTURES = ["sun", "moon", "star", "tree", "apple", "bike", "house", "book", "key"] as const;
export type PinPicture = (typeof PIN_PICTURES)[number];
export const PIN_LENGTH = 4;
export const isPin = (v: unknown): v is string => typeof v === "string" && /^[1-9]{4}$/.test(v);

export const NICKNAME_MAX = 20;

/** "gsf 482" / "GSF-482" / "gsf482" -> "GSF-482"; null if it can't be a room code. */
export function cleanRoomCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const c = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return c.length === 6 ? `${c.slice(0, 3)}-${c.slice(3)}` : null;
}

/** Trim and join repeated spaces; null if empty, too long, or has anything but letters, digits and . ' - */
export function cleanNickname(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const n = input.normalize("NFC").trim().replace(/\s+/g, " ");
  if (!/^[\p{L}\p{M}\p{N} .'\u200c\u200d-]+$/u.test(n) || !/[\p{L}\p{N}]/u.test(n)) return null;
  return [...n].length <= NICKNAME_MAX ? n : null;
}

/** "Arjun" is taken -> "Arjun A", "Arjun B"... (Hindi letters after a Hindi name). */
export function nicknameIdeas(nickname: string): string[] {
  const letters = /\p{Script=Devanagari}/u.test(nickname) ? "कखगघचछजझटठडढतथदधनपफबभमयरलवशसह" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const base = [...nickname].slice(0, NICKNAME_MAX - 2).join("").trim();
  return [...letters].map((l) => `${base} ${l}`);
}
