// Checks that Hindi and English message files stay in step: same keys,
// same {placeholders}, nothing left empty.
import { describe, expect, it } from "vitest";
import en from "./en.json";
import hi from "./hi.json";

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((out, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    return typeof v === "string" ? { ...out, [key]: v } : { ...out, ...flatten(v, key) };
  }, {});
}

/** Top-level {names} in a message, ignoring ICU plural branches like {# students}. */
function placeholders(message: string): string[] {
  return [...message.matchAll(/\{\s*([a-zA-Z]\w*)/g)].map((m) => m[1]).sort();
}

const enFlat = flatten(en as Tree);
const hiFlat = flatten(hi as Tree);

describe("messages", () => {
  it("Hindi and English have exactly the same keys", () => {
    expect(Object.keys(hiFlat).sort()).toEqual(Object.keys(enFlat).sort());
  });

  it("no message is empty", () => {
    for (const [key, value] of Object.entries({ ...enFlat, ...hiFlat })) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it.each(Object.keys(enFlat))("%s uses the same placeholders in both languages", (key) => {
    expect(new Set(placeholders(hiFlat[key] ?? ""))).toEqual(new Set(placeholders(enFlat[key])));
  });
});
