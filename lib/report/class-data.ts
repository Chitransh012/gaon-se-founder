// What the AI gets to know about a class, as plain text. No nicknames, ids, room name or school: only tags
// (lib/report/tags.ts). Answers that are rude or unreadable are left out one by one, so that one of them
// can't stop the report for the whole class; phone numbers and emails are taken out.
import "server-only";
import type { createClient } from "@aws-amplifygen3/backend-client-js";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { shorten, wordsToShow } from "@/lib/ending/plan";
import { analyseQuiz } from "@/lib/quiz/analysis";
import { QUESTIONS, type Phase } from "@/lib/quiz/quiz";
import type { ScoredAnswer } from "@/lib/quiz/score";
import { loadChapter } from "@/lib/story/chapter-files";
import { pickLists, splitPicks, type Chapter, type PromptType } from "@/lib/story/format";
import { describeChoice } from "@/lib/story/choices";
import { isUuid } from "@/lib/uuid";
import { makeTags, type Tags } from "./tags";

type TeacherDb = ReturnType<typeof createClient>;
export type Text = (key: string) => string;

export interface ClassStudent {
  id: string;
  nickname: string;
  last_active_at: string;
  progress: { chapter: number; completed_at: string | null }[];
  choices: { chapter: number; choice_no: number; first_pick: string; tries: number }[];
  prompt_answers: { chapter: number; prompt_type: PromptType; picked_option: string | null; text: string | null }[];
  quiz_results: { phase: Phase; answers: ScoredAnswer[] }[];
  founder_plans: { missions: string[] }[] | { missions: string[] } | null;
}

/** Everyone's work in one room. `db` runs as the teacher (RLS); the room must also be this teacher's own. */
export async function loadClass(db: TeacherDb, roomId: unknown, teacherId: string): Promise<ClassStudent[] | null> {
  if (typeof roomId !== "string" || !isUuid(roomId)) return null;
  const { data, error } = await db
    .from("rooms")
    .select("is_sample, created_at, students(id, nickname, last_active_at, progress(chapter, completed_at), choices(chapter, choice_no, first_pick, tries), prompt_answers(chapter, prompt_type, picked_option, text), quiz_results(phase, answers), founder_plans(missions))")
    .eq("id", roomId)
    .eq("teacher_id", teacherId)
    .maybeSingle();
  if (error) throw new Error(`Could not load the class: ${error.code} ${error.message}`);
  if (!data) return null;
  const { is_sample, created_at, students } = data as unknown as { is_sample: boolean; created_at: string; students: ClassStudent[] };
  // Time stands still in the sample class (lib/backend/rooms.ts), so nobody there has been away for weeks.
  const since = is_sample ? Date.now() - Date.parse(created_at) : 0;
  return students.map((s) => ({ ...s, last_active_at: new Date(Date.parse(s.last_active_at) + since).toISOString() }));
}

export const finishedChapters = (s: Pick<ClassStudent, "progress">) => s.progress.filter((p) => p.completed_at).length;

/** About this many letters of answers go to the AI, shared by the whole class. */
const LETTERS_IN_ALL = 60_000;
const LETTERS_EACH = { least: 40, most: 200 };
const round = (n: number) => Math.round(n * 10) / 10;

export async function describeClass(students: ClassStudent[], text: Text, now = Date.now()): Promise<{ data: string; tags: Tags }> {
  const tags = makeTags(students);
  const chapters = (await Promise.all(Array.from({ length: CHAPTER_COUNT }, (_, i) => loadChapter(i + 1)))).filter((c): c is Chapter => Boolean(c));
  const prompts = chapters.flatMap((c) => c.scenes.flatMap((s) => (s.type === "prompt" ? [{ chapter: c.chapter, prompt: s.prompt, no: `${c.chapter}${s.prompt.type === "founder_plan" ? "B" : "A"}` }] : [])));
  const answered = students.reduce((n, s) => n + s.prompt_answers.length, 0);
  const letters = Math.max(LETTERS_EACH.least, Math.min(LETTERS_EACH.most, Math.floor(LETTERS_IN_ALL / Math.max(1, answered))));
  const finished = students.map(finishedChapters);

  // The choices that took the most tries.
  const choices = chapters.flatMap((c) => c.scenes.flatMap((scene) => {
    if (scene.type !== "choice") return [];
    const mine = students.flatMap((s) => s.choices.filter((x) => x.chapter === c.chapter && x.choice_no === scene.choice.no));
    const retried = mine.filter((x) => x.tries > 1);
    if (!retried.length) return [];
    const { question, options } = describeChoice(scene, text);
    const best = options.filter((o) => o.best).map((o) => `"${o.text}"`).join(" or ");
    const counts = options.filter((o) => !o.best).map((o) => ({ ...o, n: mine.filter((x) => x.first_pick === o.id).length })).sort((a, b) => b.n - a.n);
    const tries = mine.reduce((sum, x) => sum + x.tries, 0) / mine.length;
    return [{ weight: retried.length * tries, line: `- Chapter ${c.chapter}: "${question}" ${retried.length} of ${mine.length} students needed more than one try, ${round(tries)} tries on average. Strongest answer: ${best}.${counts[0]?.n ? ` Picked first by ${counts[0].n}: "${counts[0].text}".` : ""}` }];
  })).sort((a, b) => b.weight - a.weight).slice(0, 5);

  const quiz = analyseQuiz(students.map((s) => ({ id: s.id, nickname: "", avatar: null, quiz: Object.fromEntries(s.quiz_results.map((q) => [q.phase, q.answers])) })));
  const days = (time: string) => Math.max(0, Math.floor((now - Date.parse(time)) / 86_400_000));

  const people = students.map((s, i) => {
    const score = (phase: Phase) => s.quiz_results.find((q) => q.phase === phase)?.answers.filter((a) => a.correct).length;
    const facts = [
      `finished ${finished[i]} of ${CHAPTER_COUNT} chapters`,
      `last active ${days(s.last_active_at) || "less than 1"} day(s) ago`,
      `${s.choices.filter((c) => c.tries > 1).length} of ${s.choices.length} choices needed more than one try`,
      ...(score("before") !== undefined ? [`quiz before: ${score("before")} of ${QUESTIONS.length}`] : []),
      ...(score("after") !== undefined ? [`quiz after: ${score("after")} of ${QUESTIONS.length}`] : []),
    ];
    const plan = [s.founder_plans].flat()[0];
    if (plan) facts.push(`made a founder plan (missions: ${plan.missions.join(", ")})`);
    const said = prompts.flatMap(({ chapter, prompt, no }) => {
      const answer = s.prompt_answers.find((a) => a.chapter === chapter && a.prompt_type === prompt.type);
      if (!answer) return [];
      const picks = splitPicks(answer.picked_option ?? "").flatMap((id, n) => { const o = pickLists(prompt)[n]?.find((x) => x.id === id); return o ? [text(o.text)] : []; });
      const words = wordsToShow(answer.text);
      // Shortened before the names are hidden, so that no tag is cut in two.
      return [`  ${no}: ${[...picks, ...(words ? [`"${tags.hide(shorten(words, letters))}"`] : answer.text ? ["(words left out)"] : [])].join(" - ")}`];
    });
    return [`${tags.of.get(s.id)}: ${facts.join("; ")}.`, ...said].join("\n");
  });

  // The same numbers as the chart: before and after are only compared for students who took both.
  const scores =
    quiz.before === null ? "nobody has taken it yet."
    : quiz.after === null ? `before the story ${round(quiz.before)} (${quiz.compared} students). Nobody has taken it after the story yet.`
    : `before the story ${round(quiz.before)}, after it ${round(quiz.after)}. This is only about the ${quiz.compared} students who took both.`;
  const data = [
    `CLASS: ${students.length} students. ${finished.filter(Boolean).length} finished at least one chapter. Chapters finished on average: ${round(finished.reduce((a, b) => a + b, 0) / students.length)} of ${CHAPTER_COUNT}.`,
    `QUIZ, average right answers out of ${QUESTIONS.length}: ${scores}`,
    `CHOICES WITH MANY RETRIES:\n${choices.map((c) => c.line).join("\n") || "- none"}`,
    `QUESTIONS THE STUDENTS ANSWERED IN THEIR OWN WORDS:\n${prompts.map((p) => `${p.no}: ${text(p.prompt.question)}`).join("\n")}`,
    `STUDENTS:\n${people.join("\n")}`,
  ].join("\n\n");
  return { data, tags };
}
