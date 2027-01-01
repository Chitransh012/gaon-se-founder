// A student's answers with their questions in words, for the notebook and the teacher's panel.
import "server-only";
import { getTranslations } from "next-intl/server";
import { loadChapter } from "./chapter-files";
import { pickLists, splitPicks } from "./format";
import type { StoredAnswer } from "./store";

export interface StudentAnswer extends Pick<StoredAnswer, "chapter" | "text" | "coach"> {
  question: string;
  /** The options they tapped, in the reader's language. */
  picks: string[];
}

/** The questions and options are story texts, which stay on the server. */
export async function describeAnswers(stored: StoredAnswer[]): Promise<StudentAnswer[]> {
  const text = (await getTranslations()) as unknown as (key: string) => string;
  return Promise.all(
    stored.map(async ({ chapter, prompt_type, picked_option, text: words, coach }): Promise<StudentAnswer> => {
      const scene = (await loadChapter(chapter))?.scenes.find((s) => s.type === "prompt" && s.prompt.type === prompt_type);
      const prompt = scene?.type === "prompt" ? scene.prompt : null;
      const lists = prompt ? pickLists(prompt) : [];
      const picks = splitPicks(picked_option ?? "").map((pick, i) => {
        const option = lists[i]?.find((o) => o.id === pick);
        return option ? text(option.text) : pick;
      });
      return { chapter, question: prompt ? text(prompt.question) : "", picks, text: words, coach };
    }),
  );
}
