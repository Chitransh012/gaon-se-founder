// Which words on screen light up, and when, while a line is read out.
//
// Polly's marks say when each word is spoken. Their `start` and `end` are UTF-8 bytes, which don't fit
// JavaScript strings (a Hindi letter is 3 bytes), so we never cut the text with them: we walk through
// the marks and the words on screen together and match them by what they say.

/** One entry of public/audio/<lang>/<name>.json. */
export interface Mark {
  /** Milliseconds from the start of the voice. */
  time: number;
  value: string;
}
/** From `time` on, the words `from` to `to` are lit. Words count from 0. */
export interface Beat {
  time: number;
  from: number;
  to: number;
}

/** A word without । , ! ? and quotes. Hindi vowel signs (\p{M}) belong to the word. */
const plain = (word: string) => word.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

/** The text in pieces, to draw them one by one. `word` is its number; spaces and a lone "।" have none. */
export function pieces(text: string): { text: string; word?: number }[] {
  let n = 0;
  return text.split(/(\s+)/).filter(Boolean).map((piece) => (plain(piece) ? { text: piece, word: n++ } : { text: piece }));
}

const LOOK_AHEAD = 3;
/** Polly may say several words in one go: "Rs 100" and "20 km" have one mark. */
const MOST_TOGETHER = 3;

export function beats(text: string, marks: Mark[]): Beat[] {
  const words = pieces(text).filter((p) => p.word !== undefined).map((p) => plain(p.text));
  const out: Beat[] = [];
  let at = -1; // the last lit word
  let guessed = false; // it was lit by time only
  for (const { time, value } of marks) {
    const said = plain(value);
    if (!said) continue;
    // The guess was right after all, or this is the second half of "115-115": stay there.
    if (guessed && words[at].includes(said)) {
      guessed = words[at] !== said;
      continue;
    }
    const found = find(words, said, at + 1);
    if (!found && at + 1 >= words.length) continue;
    const [from, to] = found ?? [at + 1, at + 1]; // nothing fits: move on by time, never get stuck
    out.push({ time, from, to });
    at = to;
    guessed = !found;
  }
  return out;
}

function find(words: string[], said: string, next: number): [number, number] | null {
  for (let from = next; from <= next + LOOK_AHEAD; from++)
    for (let to = from; to < Math.min(from + MOST_TOGETHER, words.length); to++) if (words.slice(from, to + 1).join("") === said) return [from, to];
  return null;
}
