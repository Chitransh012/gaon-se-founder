import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import en from "@/messages/en.json";
import hi from "@/messages/hi.json";
import voices from "@/content/audio.json";
import { loadChapter } from "./chapter-files";
import { chapterProblems, wordCount, type Chapter } from "./format";
import { mixOptions } from "./mix";
import { createOutbox, type SendResult } from "./outbox";
import { addPick, mergeStory, NEW_STORY, openChapter, parseSave, type StorySave } from "./progress";

const find = (messages: object) => (key: string) => {
  const value = key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], messages);
  return typeof value === "string" ? value : undefined;
};
const texts = { hi: find(hi), en: find(en) };
const files = readdirSync("content/chapters").filter((f) => f.endsWith(".json"));

describe("chapter files", () => {
  it.each(files)("%s has no mistakes", async (file) => {
    const n = Number(/^ch([1-5])\.json$/.exec(file)?.[1]);
    expect(n, "the name must be ch1.json to ch5.json").toBeGreaterThan(0);
    const chapter = JSON.parse(readFileSync(`content/chapters/${file}`, "utf8")) as Chapter;
    expect(chapterProblems(chapter, n, texts)).toEqual([]);
    expect(await loadChapter(n), "add it to lib/story/chapter-files.ts").toEqual(chapter);
  });

  it("chapter 3's money adds up: 7 x Rs 50, minus bus and snacks, is Rs 230", async () => {
    const scenes = (await loadChapter(3))!.scenes.filter((s) => s.type === "story" || s.type === "choice");
    const sum = (rows: { amount: number }[]) => rows.reduce((total, r) => total + r.amount, 0);
    const boards = scenes.flatMap((s) => (s.notebook?.type === "money" ? [s.notebook] : []));
    expect(boards.map((b) => [sum(b.in), sum(b.out)])).toEqual([[7 * 50, 100 + 20], [350, 120]]);
    const shop = scenes.find((s) => s.notebook?.type === "shop")!;
    expect(shop.notebook).toMatchObject({ customers: 7, profit: 350 - 120 });
    // One customer at Rs 200; 12 at Rs 20 need two bus trips; 6 guards bought for Rs 5 and sold for Rs 30.
    expect(shop.type === "choice" && shop.choice.options.map((o) => o.result)).toEqual([
      { customers: 1, profit: 200 - 120 },
      { customers: 12, profit: 12 * 20 - (2 * 100 + 20) },
      { customers: 7, profit: 230 + 6 * (30 - 5) },
    ]);
  });

  it("a chapter without a file is null", async () => {
    for (const n of [0, 6, 1.5]) expect(await loadChapter(n)).toBeNull();
  });

  it("mistakes are found", () => {
    const long = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen";
    const broken = {
      chapter: 2,
      scenes: [
        { id: "a", type: "story", background: "moon", characters: [{ id: "jay", pose: "idle" }], bubbles: [{ speaker: "papa", text: "long" }] },
        { id: "a", type: "choice", background: "mela", characters: [{ id: "jay", pose: "idle" }], bubbles: [{ speaker: "jay", text: "none" }], choice: { no: 2, options: [{ id: "x", text: "long" }, { id: "x", text: "long" }] } },
      ],
    } as unknown as Chapter;
    const found = chapterProblems(broken, 1, { en: (k) => (k === "long" ? long : undefined) }).join("\n");
    for (const part of ["ch1.json", 'background "moon"', '"papa" speaks', "16 words in en", "id is used twice", 'should be 1', "same option id", "needs a best option", "needs an outcome", '"none" is missing in en'])
      expect(found).toContain(part);
  });

  it("words are counted in both languages", () => {
    expect(wordCount("Hello, Jay - come here!")).toBe(4);
    expect(wordCount("जय, यहाँ आओ ।")).toBe(3);
  });

  it("every listed voice file exists", () => {
    for (const [lang, names] of Object.entries(voices)) for (const name of names as string[]) expect(() => readFileSync(`public/audio/${lang}/${name}.mp3`)).not.toThrow();
  });
});

describe("option order", () => {
  const students = Array.from({ length: 300 }, (_, i) => `student-${i}`);
  const all = files.map((f) => JSON.parse(readFileSync(`content/chapters/${f}`, "utf8")) as Chapter);
  const choicesOf = (c: Chapter) => c.scenes.filter((s) => s.type === "choice");
  const bestAt = (options: { best?: boolean }[]) => options.findIndex((o) => o.best);

  it("keeps every option, and stays the same for the same student", () => {
    for (const c of all) for (const s of choicesOf(c)) for (const student of students.slice(0, 20)) {
      const mixed = mixOptions(s, student, c.chapter);
      expect(mixed.map((o) => o.id).sort()).toEqual(s.choice.options.map((o) => o.id).sort());
      expect(mixOptions(s, student, c.chapter)).toEqual(mixed);
    }
  });

  it("in every chapter, the best option moves from choice to choice", () => {
    for (const c of all) for (const student of students) {
      const places = choicesOf(c).slice(0, 3).map((s) => bestAt(mixOptions(s, student, c.chapter)));
      expect(new Set(places).size, `${student}, chapter ${c.chapter}`).toBe(places.length);
    }
  });

  it("classmates see it in different places, about equally often", () => {
    for (const c of all) for (const s of choicesOf(c)) {
      const counts = s.choice.options.map((_, i) => students.filter((student) => bestAt(mixOptions(s, student, c.chapter)) === i).length);
      const fair = students.length / counts.length;
      for (const n of counts) expect(Math.abs(n - fair)).toBeLessThan(fair * 0.35);
    }
  });
});

const option = (id: string, best = false) => ({ id, text: id, best, outcome: id });
const scene = (id: string, no?: number) => ({
  id, background: "mela" as const, characters: [], bubbles: [],
  ...(no ? { type: "choice" as const, choice: { no, options: [option("bad"), option("worse"), option("good", true)] } } : { type: "story" as const }),
});
const chapter = { chapter: 1, scenes: [scene("s1"), scene("c1", 1), scene("s2"), scene("c2", 2), scene("s3")] } as Chapter;
const save = (lastScene: string | null, choices: StorySave["choices"] = {}, completed = false, prompts: StorySave["prompts"] = {}): StorySave => ({ lastScene, choices, completed, prompts });
const good = { first: "good", final: "good", tries: 1 };

describe("progress rules", () => {
  it("first pick stays, final pick and tries follow", () => {
    expect(addPick(addPick(addPick(undefined, "bad"), "worse"), "good")).toEqual({ first: "bad", final: "good", tries: 3 });
  });

  it("10 points for each solved choice, once, however often the save arrives", () => {
    const one = mergeStory(chapter, NEW_STORY, save("s2", { 1: good }));
    expect(one).toEqual({ lastScene: "s2", completed: false, choices: { 1: good }, prompts: {}, points: 10 });
    expect(mergeStory(chapter, one, save("s2", { 1: good }))).toEqual(one);
    expect(mergeStory(chapter, one, save("s3", { 1: good, 2: { first: "bad", final: "good", tries: 2 } })).points).toBe(20);
  });

  it("a wrong pick gives no points and doesn't open the next scene", () => {
    expect(mergeStory(chapter, NEW_STORY, save("s2", { 1: { first: "bad", final: "worse", tries: 2 } }))).toMatchObject({ lastScene: "c1", points: 0 });
  });

  it("an old save arriving late never moves progress back", () => {
    const now = mergeStory(chapter, NEW_STORY, save("s2", { 1: { first: "bad", final: "good", tries: 3 } }));
    expect(mergeStory(chapter, now, save("s1", { 1: { first: "worse", final: "worse", tries: 1 } }))).toEqual(now);
    expect(mergeStory(chapter, now, save(null))).toEqual(now);
  });

  it("can't be completed with an unsolved choice, and can't be changed after it is completed", () => {
    expect(mergeStory(chapter, NEW_STORY, save("s3", { 1: good }, true))).toMatchObject({ completed: false, lastScene: "c2", points: 10 });
    const done = mergeStory(chapter, NEW_STORY, save("s3", { 1: good, 2: good }, true));
    expect(done).toMatchObject({ completed: true, lastScene: "s3", points: 20 });
    expect(mergeStory(chapter, done, save("s1", { 1: { first: "bad", final: "bad", tries: 9 } }))).toBe(done);
  });

  it("unknown scenes and options are ignored", () => {
    expect(mergeStory(chapter, NEW_STORY, save("nope", { 1: { ...good, first: "nope" }, 9: good }))).toEqual({ ...NEW_STORY, lastScene: "s1" });
  });

  it("only well-formed saves are accepted", () => {
    expect(parseSave(save("s1", { 1: good }))).toEqual(save("s1", { 1: good }));
    for (const bad of [null, "x", {}, save("s1", [] as never), save("x".repeat(41)), save("s1", { x: good }), save("s1", { 1: { ...good, tries: 0 } }), save("s1", { 1: { ...good, tries: 1.5 } }), save("s1", { 1: null as never })])
      expect(parseSave(bad)).toBeNull();
  });

  it("a prompt must be answered, with words where they are needed; the first answer stays", () => {
    const prompt = (type: string, write: boolean) => ({ id: type, type: "prompt", prompt: { type, title: "t", question: "q", ask: "a", write, options: [{ id: "a", text: "a" }, { id: "own", text: "own", write: true }] } });
    const story = { chapter: 1, scenes: [scene("s1"), prompt("what_would_you", false), prompt("founder_plan", true)] } as unknown as Chapter;
    const say = (option: string, text = "") => ({ option, text, language: "hi" as const });
    const at = (p: StorySave["prompts"]) => mergeStory(story, NEW_STORY, save("founder_plan", {}, true, p));
    expect(at({})).toMatchObject({ lastScene: "what_would_you", completed: false });
    expect(at({ what_would_you: say("own") }).prompts).toEqual({});
    expect(at({ what_would_you: say("nope", "x") }).prompts).toEqual({});
    expect(at({ what_would_you: say("a"), founder_plan: say("a") })).toMatchObject({ lastScene: "founder_plan", completed: false });
    const first = at({ what_would_you: say("a") });
    expect(mergeStory(story, first, save(null, {}, false, { what_would_you: say("own", "later") })).prompts).toEqual(first.prompts);
    expect(at({ what_would_you: say("own", "दुकान"), founder_plan: say("a", "sabko") })).toMatchObject({ completed: true, points: 0 });
  });

  it("a prompt without options needs only words", () => {
    const story = { chapter: 1, scenes: [{ id: "p", type: "prompt", prompt: { type: "founder_plan", title: "t", question: "q", ask: "a", options: [] } }] } as unknown as Chapter;
    const at = (option: string, text: string) => mergeStory(story, NEW_STORY, parseSave(save("p", {}, true, { founder_plan: { option, text, language: "en" } }))!);
    expect(at("", "")).toMatchObject({ completed: false, prompts: {} });
    expect(at("water", "x")).toMatchObject({ completed: false, prompts: {} });
    expect(at("", "Sell water")).toMatchObject({ completed: true, prompts: { founder_plan: { option: "", text: "Sell water" } } });
  });

  it("a prompt with two lists needs a pick in both, and words", () => {
    const list = (...ids: string[]) => ids.map((id) => ({ id, text: id }));
    const story = { chapter: 1, scenes: [{ id: "p", type: "prompt", prompt: { type: "founder_plan", title: "t", question: "q", ask: "a", write: true, options: list("farmers", "families"), also: { question: "q2", options: list("free", "under-20") } } }] } as unknown as Chapter;
    const done = (option: string, text = "x") => mergeStory(story, NEW_STORY, parseSave(save("p", {}, true, { founder_plan: { option, text, language: "en" } }))!).completed;
    expect(done("farmers+under-20")).toBe(true);
    expect(done("farmers+under-20", "")).toBe(false);
    for (const bad of ["", "farmers", "farmers+", "+free", "free+farmers", "farmers+nope", "farmers+free+free"]) expect(done(bad), bad).toBe(false);
  });

  it("typed text is tidied: any script, no control characters or broken emoji, 300 letters at most", () => {
    const parsed = (text: unknown) => parseSave({ ...save("s1"), prompts: { founder_plan: { option: "a", text, language: "hi" } } })?.prompts.founder_plan?.text;
    expect(parsed("  पानी\nki\u0000 dikkat 🙂\ud83d ")).toBe("पानी ki dikkat 🙂");
    expect(parsed("🙂".repeat(400))).toBe("🙂".repeat(300));
    expect(parsed(5)).toBeUndefined();
    expect(parseSave({ lastScene: null, completed: false, choices: {} })).toEqual(save(null)); // from before prompts existed
  });

  it("chapters open one by one", () => {
    expect([[], [1], [1, 2, 3], [2], [1, 2, 3, 4, 5]].map(openChapter)).toEqual([1, 2, 4, 1, 6]);
  });
});

describe("outbox", () => {
  const phone = () => {
    const data = new Map<string, string>();
    return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  };
  const ok: SendResult = { ok: true, changed: true };

  it("keeps a save while offline, retries by itself, then removes it", async () => {
    vi.useFakeTimers();
    const store = phone();
    let online = false;
    const send = vi.fn(async (): Promise<SendResult> => { if (!online) throw new TypeError("Failed to fetch"); return ok; });
    const box = createOutbox(() => store, send);
    box.put("arjun", 1, save("s1"));
    await box.flush("arjun");
    expect(box.getState().waiting).toBe("offline");
    expect(store.data.size).toBe(1);
    online = true;
    await vi.advanceTimersByTimeAsync(5000);
    expect(store.data.size).toBe(0);
    expect(box.getState()).toEqual({ waiting: null, changes: 1 });
    vi.useRealTimers();
  });

  it("survives closing the browser, and only goes out for the student it belongs to", async () => {
    const store = phone();
    const before = createOutbox(() => store, async () => ({ ok: false, reason: "refused" }));
    before.put("arjun", 1, save("s2", { 1: good }));
    await before.flush("arjun");

    const send = vi.fn(async () => ok);
    const after = createOutbox(() => store, send);
    await after.flush("neha");
    expect(send).not.toHaveBeenCalled();
    expect(after.pending("arjun", 1)).toEqual(save("s2", { 1: good }));
    await after.flush("arjun");
    expect(send).toHaveBeenCalledExactlyOnceWith("arjun", 1, save("s2", { 1: good }));
    expect(store.data.size).toBe(0);
  });

  it("a save made while another is on its way is sent too", async () => {
    const sent: (string | null)[] = [];
    let release = () => {};
    const box = createOutbox(phone, async (_s, _c, s) => { sent.push(s.lastScene); if (sent.length === 1) await new Promise<void>((r) => { release = r; }); return ok; });
    box.put("arjun", 1, save("s1"));
    box.put("arjun", 1, save("s2"));
    release();
    await box.flush("arjun");
    expect(sent).toEqual(["s1", "s2"]);
  });

  it("works when local storage is full or switched off", async () => {
    const send = vi.fn(async () => ok);
    const box = createOutbox(() => { throw new Error("denied"); }, send);
    box.put("arjun", 1, save("s1"));
    await box.flush("arjun");
    expect(send).toHaveBeenCalledOnce();
    expect(box.pending("arjun", 1)).toBeNull();
  });
});
