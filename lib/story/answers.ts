// A student's answers and choices in words, for the notebook and the teacher's panel.
import "server-only";
import { getTranslations } from "next-intl/server";
import { loadChapter } from "./chapter-files";
import { pickLists, splitPicks } from "./format";
import { describeChoice } from "./choices";
import type { StoredAnswer, StoredChoice } from "./store";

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

/** A choice of the story as the teacher sees it: what came first, and how many tries it took. */
export interface StudentChoice {
  chapter: number;
  question: string;
  first: string;
  /** Was the first pick already a strong one? */
  strong: boolean;
  /** Where they ended up, if that is another option. */
  final: string | null;
  tries: number;
}

export async function describeChoices(stored: StoredChoice[]): Promise<StudentChoice[]> {
  const text = (await getTranslations()) as unknown as (key: string) => string;
  return Promise.all(
    stored.map(async ({ chapter, choice_no, first_pick, final_pick, tries }): Promise<StudentChoice> => {
      const scene = (await loadChapter(chapter))?.scenes.find((s) => s.type === "choice" && s.choice.no === choice_no);
      const { question, options } = scene?.type === "choice" ? describeChoice(scene, text) : { question: "", options: [] };
      const option = (id: string) => options.find((o) => o.id === id);
      return {
        chapter,
        question,
        first: option(first_pick)?.text ?? first_pick,
        strong: Boolean(option(first_pick)?.best),
        final: final_pick && final_pick !== first_pick ? (option(final_pick)?.text ?? final_pick) : null,
        tries,
      };
    }),
  );
}
