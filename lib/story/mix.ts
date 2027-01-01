// The order in which a student sees the options of a choice. The chapter file can list them in any
// order (usually A, B, C from the design): the player always mixes them. Picks are saved by option
// id, so the order never matters for progress.
import type { ChoiceScene, Option } from "./format";

/** The same text always gives the same number; similar texts give very different ones (FNV-1a, then mixed). */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** In an order that depends only on `seed`. */
export const shuffled = <T>(items: T[], seed: string, name: (item: T) => string): T[] =>
  items.map((item) => ({ item, at: hash(`${seed}/${name(item)}`) })).sort((a, b) => a.at - b.at).map(({ item }) => item);

/**
 * Not random each time: a student who comes back sees the same order. Classmates see different
 * ones. Within a chapter the best option takes each place once before a place is used again, so
 * it is never "always the middle one".
 */
export function mixOptions({ choice }: ChoiceScene, studentId: string, chapter: number): Option[] {
  const seed = `${studentId}/${chapter}`;
  const { no, options } = choice;
  const best = options.find((o) => o.best);
  const others = shuffled(options.filter((o) => o !== best), `${seed}/${no}`, (o) => o.id);
  if (!best) return others;
  const places = shuffled(options.map((_, i) => i), seed, String);
  others.splice(places[(no - 1) % places.length], 0, best);
  return others;
}
