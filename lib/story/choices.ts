// A choice of the story in words, for the teacher's panel and the class report. `text` finds a story text.
import type { ChoiceScene } from "./format";

export function describeChoice(scene: ChoiceScene, text: (key: string) => string) {
  return {
    // "What should Jay do?" alone says little: the bubble before it too.
    question: scene.bubbles.slice(-2).map((b) => text(b.text)).join(" "),
    options: scene.choice.options.map((o) => ({ id: o.id, text: text(o.text), best: Boolean(o.best) })),
  };
}
