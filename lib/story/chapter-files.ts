// Finds a chapter's story. Every file in content/chapters/ has its line here
// (npm test fails if a file is missing from this list).
import type { Chapter } from "./format";

const FILES: Record<number, () => Promise<{ default: unknown }>> = {
  1: () => import("@/content/chapters/ch1.json"),
  2: () => import("@/content/chapters/ch2.json"),
  3: () => import("@/content/chapters/ch3.json"),
  4: () => import("@/content/chapters/ch4.json"),
  5: () => import("@/content/chapters/ch5.json"),
};

export const hasStory = (n: number) => n in FILES;

export async function loadChapter(n: number): Promise<Chapter | null> {
  // JSON imports are typed loosely ("type": string); chapterProblems() checks the real shape in npm test.
  return hasStory(n) ? ((await FILES[n]()).default as Chapter) : null;
}
