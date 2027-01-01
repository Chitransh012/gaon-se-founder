import { describe, expect, it } from "vitest";
import { analyseQuiz, type QuizStudent } from "./analysis";
import type { ScoredAnswer } from "./score";

const marks = (...m: (boolean | null)[]): ScoredAnswer[] => m.map((correct, i) => ({ question: (["earn", "pen", "problem"] as const)[i], answer: "x", correct }));
const student = (id: string, before?: ScoredAnswer[], after?: ScoredAnswer[]): QuizStudent => ({ id, nickname: id, avatar: null, quiz: { ...(before && { before }), ...(after && { after }) } });

describe("the class's quiz numbers", () => {
  it("compares only students who took both", () => {
    const quiz = analyseQuiz([student("a", marks(false, true, false), marks(true, true, true)), student("b", marks(null, false, false), marks(true, false, true)), student("c", marks(true, true, true)), student("d")]);
    expect(quiz).toMatchObject({ compared: 2, before: 0.5, after: 2.5, waiting: 1, all: { before: { count: 3 }, after: { count: 2 } } });
    expect(quiz.questions).toEqual([{ id: "earn", before: 0, after: 2 }, { id: "pen", before: 1, after: 1 }, { id: "problem", before: 0, after: 2 }]);
  });
  it("nobody has finished, or nobody has started", () => {
    expect(analyseQuiz([student("a", marks(true, false, false))])).toMatchObject({ compared: 1, before: 1, after: null });
    expect(analyseQuiz([])).toMatchObject({ compared: 0, before: null, after: null, all: { before: null, after: null }, review: [] });
  });
  it("lists what waits first, then what the teacher marked, and nothing else", () => {
    const marked = marks(true, true, true);
    marked[0].markedBy = "teacher";
    expect(analyseQuiz([student("a", marked), student("b", marks(null, true, false))]).review.map((r) => [r.studentId, r.correct])).toEqual([["b", null], ["a", true]]);
  });
});
