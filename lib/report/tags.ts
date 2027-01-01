// Nicknames never go to the AI. Each student gets a tag like [[S01]]; which tag is whose stays on the
// server, and the names are put back into the AI's reply.

export interface Tags {
  /** Student id -> tag. */
  of: Map<string, string>;
  /** A student's own words, with every nickname of the class replaced by its tag. */
  hide(words: string): string;
  /** Puts the nicknames back, and says whose they were. Only exact tags of this class count. */
  restore(text: string): { text: string; ids: string[] };
}

const TAG = /\[\[S\d{2,}\]\]/g;
/** What is left of a tag that the AI changed, like "S01", "[S01]" or a tag nobody has. */
const BROKEN = new RegExp(String.raw`\[\[|\]\]|(?<![\p{L}\p{N}])S[-\s]?\d{2,}(?!\p{N})`, "u");

const key = (name: string) => name.normalize("NFC").toLowerCase();
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function makeTags(students: { id: string; nickname: string }[]): Tags {
  // In the order of the ids, which are random: the numbers say nothing about the names.
  const list = [...students].sort((a, b) => a.id.localeCompare(b.id)).map((s, i) => ({ ...s, tag: `[[S${String(i + 1).padStart(2, "0")}]]` }));
  const byTag = new Map(list.map((s) => [s.tag, s]));
  const byName = new Map(list.map((s) => [key(s.nickname), s.tag]));
  // Whole words only, the longest name first ("Neha K" before "Neha").
  const names = [...byName.keys()].sort((a, b) => b.length - a.length).map((n) => escapeRegExp(n).replace(/\s+/g, String.raw`\s+`));
  const NAMES = names.length ? new RegExp(String.raw`(?<![\p{L}\p{M}\p{N}])(?:${names.join("|")})(?![\p{L}\p{M}\p{N}])`, "giu") : null;
  return {
    of: new Map(list.map((s) => [s.id, s.tag])),
    hide(words) {
      // Without these, nobody can write a tag themselves, or close the part with the answers.
      const text = words.normalize("NFC").replace(/[[\]<>]/g, " ");
      return NAMES ? text.replace(NAMES, (name) => byName.get(key(name).replace(/\s+/g, " ")) ?? " ") : text;
    },
    restore(text) {
      const ids: string[] = [];
      const restored = text.replace(TAG, (tag) => {
        const student = byTag.get(tag);
        if (student) ids.push(student.id);
        return student?.nickname ?? tag;
      });
      return { text: restored, ids };
    },
  };
}

/** True if the text has a changed or unknown tag, which couldn't be turned back into a name. */
export const hasBrokenTag = (text: string, tags: Tags) => {
  const known = new Set(tags.of.values());
  return BROKEN.test(text.replace(TAG, (tag) => (known.has(tag) ? "" : tag)));
};
