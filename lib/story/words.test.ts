import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import hi from "@/messages/hi.json";
import voices from "@/content/audio.json";
import { line } from "@/lib/ending/lines";
import type { Chapter } from "./format";
import { beats, pieces, type Mark } from "./words";

const marksOf = (...values: string[]): Mark[] => values.map((value, i) => ({ time: i * 100, value }));
const lit = (text: string, ...values: string[]) => beats(text, marksOf(...values)).map((b) => (b.from === b.to ? b.from : [b.from, b.to]));

describe("lighting the spoken words", () => {
  it("keeps every letter of the text", () => {
    for (const text of ["जय, यहाँ आओ ।", "“Hi!”  Jay - come"]) expect(pieces(text).map((p) => p.text).join("")).toBe(text);
  });
  it("ignores punctuation and quotes", () => {
    expect(lit("पापा ने पूछा: “तुझे कैसे?” ।", "पापा", "ने", "पूछा", "तुझे", "कैसे")).toEqual([0, 1, 2, 3, 4]);
  });
  it("lights words that are spoken in one go together", () => {
    expect(lit("only Rs 50,000 now, 20 km away", "only", "Rs 50,000", "now", "20 km", "away")).toEqual([0, [1, 2], 3, [4, 5], 6]);
  });
  it("looks ahead up to 3 words", () => {
    expect(lit("a b c d e", "a", "e")).toEqual([0, 4]);
  });
  it("moves on by time when nothing fits, and finds its way back", () => {
    expect(lit("only ₹50 each today", "only", "fifty", "rupees", "each", "today")).toEqual([0, 1, 2, 3]);
    expect(lit("one two", "x", "y", "z", "z")).toEqual([0, 1]);
  });
  it("stays on 115-115 for both numbers", () => {
    expect(lit("दोनों को 115-115 रुपये मिले।", "दोनों", "को", "115", "115", "रुपये", "मिले")).toEqual([0, 1, 2, 3, 4]);
  });

  it("reaches every word of every voice, in order", () => {
    for (const [lang, messages] of Object.entries({ hi, en })) {
      const texts = new Map<string, string>();
      const walk = (o: unknown) => {
        if (!o || typeof o !== "object") return;
        const { audio, outcome, text, question } = o as Record<string, string | undefined>;
        const key = outcome ?? text ?? question;
        if (audio && key) texts.set(audio, key.split(".").reduce<unknown>((m, k) => (m as Record<string, unknown>)[k], messages) as string);
        Object.values(o).forEach(walk);
      };
      for (let n = 1; n <= 5; n++) walk(JSON.parse(readFileSync(`content/chapters/ch${n}.json`, "utf8")) as Chapter);
      walk(JSON.parse(readFileSync("content/quiz.json", "utf8")));
      const endings = (tree: object, path = ""): string[] => Object.entries(tree).flatMap(([k, v]) => (typeof v === "string" ? [path + k] : endings(v, `${path}${k}.`)));
      walk(endings(en.endingVoice).map(line));
      expect([...texts.keys()].sort()).toEqual([...voices[lang as "hi" | "en"]].sort());
      for (const [name, text] of texts) {
        const words = pieces(text).filter((p) => p.word !== undefined).length;
        const all = beats(text, JSON.parse(readFileSync(`public/audio/${lang}/${name}.json`, "utf8")) as Mark[]);
        expect(all.flatMap((b) => Array.from({ length: b.to - b.from + 1 }, (_, i) => b.from + i)), `${lang}/${name}`).toEqual(Array.from({ length: words }, (_, i) => i));
      }
    }
  });
});
