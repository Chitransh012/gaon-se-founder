// The five chapters. Titles live in messages/*.json under "chapters".
export const CHAPTER_KEYS = ["c1", "c2", "c3", "c4", "c5"] as const;
export type ChapterKey = (typeof CHAPTER_KEYS)[number];
export const CHAPTER_COUNT = CHAPTER_KEYS.length;

/** "3" -> "c3"; anything that isn't 1..5 -> null. */
export function chapterKeyFromParam(param: string): ChapterKey | null {
  if (!/^[1-9]\d*$/.test(param)) return null;
  const n = Number(param);
  return n >= 1 && n <= CHAPTER_COUNT ? CHAPTER_KEYS[n - 1] : null;
}
