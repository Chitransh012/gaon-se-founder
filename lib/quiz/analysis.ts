// The class's quiz numbers for the teacher. No server code in here: the dashboard works them out itself.
import { PHASES, QUESTIONS, type Phase, type QuizAnswers } from "./quiz";
import type { ScoredAnswer } from "./score";

export interface QuizStudent {
  id: string;
  nickname: string;
  avatar: string | null;
  quiz: Partial<Record<Phase, ScoredAnswer[]>>;
}
export interface ReviewItem {
  studentId: string;
  nickname: string;
  avatar: string | null;
  phase: Phase;
  question: keyof QuizAnswers;
  answer: string;
  /** Null: waits for the teacher. */
  correct: boolean | null;
}

/** Only answers the AI couldn't check are the teacher's to mark. She can change her mark later. */
export const isForTeacher = (a: ScoredAnswer) => a.correct === null || a.markedBy === "teacher";
export const scoreOf = (answers: ScoredAnswer[]) => answers.filter((a) => a.correct).length;

export function analyseQuiz(students: QuizStudent[]) {
  const took = (phase: Phase) => students.filter((s) => s.quiz[phase]);
  const average = (group: QuizStudent[], phase: Phase) => group.reduce((sum, s) => sum + scoreOf(s.quiz[phase] ?? []), 0) / group.length;
  const both = took("before").filter((s) => s.quiz.after);
  const all = Object.fromEntries(PHASES.map((p) => [p, took(p).length ? { count: took(p).length, average: average(took(p), p) } : null])) as Record<Phase, { count: number; average: number } | null>;
  // Before and after are compared for the same students: otherwise only the ones who finished would be in "after".
  const group = both.length ? both : took("before");
  const review = students
    .flatMap((s) => PHASES.flatMap((phase) => (s.quiz[phase] ?? []).filter(isForTeacher).map((a): ReviewItem => ({ studentId: s.id, nickname: s.nickname, avatar: s.avatar, phase, question: a.question, answer: String(a.answer), correct: a.correct }))))
    .sort((a, b) => Number(a.correct !== null) - Number(b.correct !== null));
  return {
    all,
    compared: group.length,
    before: group.length ? average(group, "before") : null,
    after: both.length ? average(both, "after") : null,
    /** How many of the compared students had each question right. */
    questions: QUESTIONS.map((q) => {
      const right = (phase: Phase) => group.filter((s) => s.quiz[phase]?.some((a) => a.question === q.id && a.correct)).length;
      return { id: q.id, before: right("before"), after: both.length ? right("after") : null };
    }),
    review,
    waiting: review.filter((r) => r.correct === null).length,
  };
}
export type QuizAnalysis = ReturnType<typeof analyseQuiz>;
