// The sample class must look like something the game itself could have saved, and be kind and safe to show.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newRoomCode } from "@/lib/backend/rooms";
import { answerLanguage } from "@/lib/coach/coach";
import { hasLabel } from "@/lib/report/report";
import { findAbusiveWords, maskPersonalDetails } from "@/lib/safety";
import { loadChapter } from "@/lib/story/chapter-files";
import { mergeStory, NEW_STORY, type StorySave } from "@/lib/story/progress";
import { cleanNickname, cleanRoomCode, isAvatar } from "@/lib/students/rules";
import { DEMO_ROOM, SAMPLE_ROOM, SAMPLE_STUDENTS, sampleCoach, sampleRows } from "./sample-class";

const story = (await Promise.all([1, 2, 3, 4, 5].map(loadChapter))).map((c) => c!);
let n = 0;
const rows = sampleRows("room", story, new Date("2027-01-10T10:00:00Z"), () => `id-${++n}`);
type Row = Record<string, never>;

describe("the sample class", () => {
  it("has five students who played differently", () => {
    expect(SAMPLE_STUDENTS.map((s) => s.chapters.length)).toEqual([5, 5, 5, 3, 1]);
    for (const s of SAMPLE_STUDENTS) {
      expect(cleanNickname(s.nickname)).toBe(s.nickname);
      expect(isAvatar(s.avatar)).toBe(true);
    }
    expect(rows.quiz_results).toHaveLength(8);
    expect(rows.founder_plans).toHaveLength(3);
    expect(rows.class_reports).toHaveLength(2);
  });
  it("the game would have saved exactly this", () => {
    for (const p of rows.progress as Row[]) {
      const mine = (r: Row) => r.student_id === p.student_id && r.chapter === p.chapter;
      const save: StorySave = {
        lastScene: p.last_scene,
        completed: p.completed_at !== null,
        choices: Object.fromEntries((rows.choices as Row[]).filter(mine).map((c) => [c.choice_no, { first: c.first_pick, final: c.final_pick, tries: c.tries }])),
        prompts: Object.fromEntries((rows.prompt_answers as Row[]).filter(mine).map((a) => [a.prompt_type, { option: a.picked_option ?? "", text: a.text ?? "", language: a.language }])),
      };
      expect(mergeStory(story[(p.chapter as number) - 1], NEW_STORY, save)).toEqual({ ...save, points: p.founder_points });
    }
    for (const c of rows.choices as Row[]) expect((c.tries as number) > 1).toBe(c.first_pick !== c.final_pick);
    const choices = new Set((rows.choices as Row[]).map((c) => `${c.chapter}.${c.choice_no}`));
    for (const s of SAMPLE_STUDENTS) for (const key of Object.keys(s.retries)) expect(choices).toContain(key);
  });
  it("the coach's replies follow the coach's own rules: short, one question, the student's language", () => {
    for (const { text, reply, checks } of SAMPLE_STUDENTS.flatMap((s) => s.chapters.flat())) {
      expect(Boolean(reply), text).toBe(Boolean(text));
      if (!text || !reply) continue;
      expect(answerLanguage(reply, "en"), reply).toBe(answerLanguage(text, "en"));
      expect(reply.split(/\s+/).length, reply).toBeLessThan(40);
      expect(reply.match(/\?/g), reply).toHaveLength(1);
      expect(maskPersonalDetails(text).text !== text, text).toBe(Boolean(checks?.includes("masked")));
    }
  });
  it("is kind and safe to show to everyone", () => {
    const all = JSON.stringify(rows);
    expect(findAbusiveWords(all)).toEqual([]);
    expect(hasLabel(all)).toBe(false);
    expect(all).not.toMatch(/\d{10}/);
  });
  it("/demo has a saved coach reply in both languages for every question", () => {
    for (const chapter of [1, 2, 3, 4, 5]) for (const locale of ["hi", "en"] as const) {
      const coach = sampleCoach(locale, chapter);
      for (const said of [coach.what_would_you, coach.founder_plan]) {
        expect(said?.answer && answerLanguage(said.answer, locale)).toBe(locale);
        expect(said?.reply && answerLanguage(said.reply, locale)).toBe(locale);
      }
    }
  });
  it("its room codes can't belong to a real class", () => {
    for (const { code } of [DEMO_ROOM, SAMPLE_ROOM]) {
      expect(cleanRoomCode(code)).toBe(code);
      expect(code).toMatch(/[AEIOU]/);
    }
    for (let i = 0; i < 200; i++) expect(newRoomCode()).not.toMatch(/[AEIOU]/);
  });
});

const filesIn = (dir: string) => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/\.(test|preview)\.ts$/.test(f)).map((f) => `${dir}/${f}`);

describe("what must stay out", () => {
  it("/demo never calls the AI, saves anything or uses the server's admin power", () => {
    const files = [...filesIn("app/demo"), ...filesIn("components/demo"), ...filesIn("lib/demo")];
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/@\/lib\/ai"|service-role|coach\/records|ask-coach|story\/outbox|\/api\/|\.(insert|update|upsert|delete|rpc)\(/);
  });
  it("every page under /dev is off in production", () => {
    const pages = filesIn("app/dev").filter((f) => /(page\.tsx|route\.ts)$/.test(f));
    expect(pages.length).toBeGreaterThan(0);
    for (const f of pages) expect(readFileSync(f, "utf8"), f).toMatch(/await connection\(\);[^\n]*\n\s*if \(process\.env\.AMPLIFY_ENVIRONMENT_NAME === "production"\) notFound\(\);/);
  });
  it("the old AI test route is gone", () => expect(existsSync("app/api/ai-test")).toBe(false));
});
