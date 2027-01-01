// Makes the story's voice files with Amazon Polly (voice: Kajal, neural), in Hindi and English.
//
//   npm run generate:audio -- --chapter 1     only Chapter 1 (leave it out for all five, the quiz and the ending)
//   npm run generate:audio -- --dry-run       shows what would be sent and the cost; sends nothing
//   npm run generate:audio -- --all-lines     also outcomes, lessons, job cards and prompt questions
//
// For each speech bubble it writes two files in public/audio/<hi|en>/:
//   <name>.mp3    the voice
//   <name>.json   when each word is spoken: [{ time, type, start, end, value }]. `time` is in
//                 milliseconds. `start` and `end` count UTF-8 BYTES of the text, not letters.
// <name> is the bubble's "audio" value, which is its text key as the story player needs it:
// "story.ch1.problem.didi1" becomes "ch1-problem-didi1". For the ending, every text under "endingVoice"
// gets a voice: "endingVoice.plan.step.text" becomes "end-plan-step-text".
//
// content/audio-hashes.json remembers what each file was made from. A line is sent again only
// when its text or the voice settings changed, or a file is missing. Commit it with the audio.
// content/audio.json gets the names of all voices, for the story player.
//
// Needs: AWS credentials for profile gsf (aws login --profile gsf).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { PollyClient, SynthesizeSpeechCommand, type SynthesizeSpeechCommandInput } from "@aws-sdk/client-polly";
import { fromIni } from "@aws-sdk/credential-providers";
import type { QuizQuestion } from "../lib/quiz/quiz";
import type { Chapter, Scene } from "../lib/story/format";

const PROFILE = "gsf";
const REGION = "ap-south-1";
const LANGUAGES = { hi: "hi-IN", en: "en-IN" } as const;
type Lang = keyof typeof LANGUAGES;
const LANGS = Object.keys(LANGUAGES) as Lang[];
const VOICE = { VoiceId: "Kajal", Engine: "neural" } as const;
const SAMPLE_RATE = "22050";
/** Neural voices in Mumbai. Speech marks cost the same as audio, so every line is paid for twice. */
const USD_PER_MILLION_CHARACTERS = 16;
const REQUESTS_PER_LINE = 2;
/** Polly allows about 8 neural requests a second. */
const LINES_AT_ONCE = 3;

/** Kajal reads "Rs 500" as "500 rupees" by herself, but in a few English lines she says "rupee". */
const sayRupees = (text: string) => text.replace(/\bRs (\d[\d,]*\d|\d)/g, "$1 rupees");
/** Lines that Polly must get in other words to say them right. The text on screen stays the same. */
const SPOKEN: Record<string, (text: string) => string> = {
  "en story.ch4.big-shop.price": sayRupees,
  "en story.ch5.finance.like": sayRupees,
  // She reads "115-115" as "from 115 to 115".
  "hi story.ch3.more-people.share": (text) => text.replace("115-115", "115, 115"),
};

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HASHES = join(ROOT, "content/audio-hashes.json");
/** The story player uses only the voices listed here. */
const VOICES = join(ROOT, "content/audio.json");
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"));

// ---------- what to voice ----------
interface Line {
  key: string;
  name: string;
}

/** The questions of the quiz and their options (content/quiz.json). */
const quizLines = (readJson(join(ROOT, "content/quiz.json")) as QuizQuestion[]).flatMap((q) => [q, ...(q.options ?? [])]).map((l): Line => ({ key: l.text, name: l.audio }));

/** Every text under "endingVoice": the founder plan, the missions and the certificate. */
const endingLines = (tree: object, path = ""): Line[] =>
  Object.entries(tree).flatMap(([key, value]) => {
    if (typeof value !== "string") return endingLines(value, `${path}${key}.`);
    // The same names as line() in lib/ending/lines.ts; npm test compares them.
    return [{ key: `endingVoice.${path}${key}`, name: `end-${path}${key}`.replaceAll(".", "-") }];
  });

function linesOf(scene: Scene, allLines: boolean): Line[] {
  const line = (key: string | undefined, name: string | undefined): Line[] => (key && name ? [{ key, name }] : []);
  if (scene.type === "story" || scene.type === "choice") {
    const bubbles = scene.bubbles.flatMap((b) => line(b.text, b.audio));
    if (!allLines || scene.type === "story") return bubbles;
    return [...bubbles, ...scene.choice.options.flatMap((o) => line(o.outcome, o.audio))];
  }
  if (!allLines) return [];
  if (scene.type === "lesson") return scene.points.flatMap((p) => line(p.text, p.audio));
  if (scene.type === "job") return [scene.title, scene.work, scene.like, scene.start].flatMap((l) => line(l.text, l.audio));
  return [...line(scene.prompt.question, scene.prompt.audio), ...line(scene.prompt.also?.question, scene.prompt.also?.audio)];
}

function textIn(messages: unknown, key: string, lang: Lang): string {
  const value = key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], messages);
  if (typeof value !== "string" || !value.trim()) throw new Error(`Text "${key}" is missing in messages/${lang}.json`);
  return value;
}

const { values: args } = parseArgs({
  options: { chapter: { type: "string" }, "all-lines": { type: "boolean", default: false }, "dry-run": { type: "boolean", default: false } },
});
if (args.chapter !== undefined && !/^[1-5]$/.test(args.chapter)) throw new Error("--chapter must be 1 to 5");
const chapters = args.chapter ? [Number(args.chapter)] : [1, 2, 3, 4, 5];

interface Job {
  lang: Lang;
  name: string;
  /** As on screen. */
  text: string;
  /** As sent to Polly. */
  spoken: string;
  hash: string;
  mp3: string;
  marks: string;
}
const jobs = new Map<string, Job>();
for (const lang of LANGS) {
  const messages = readJson(join(ROOT, `messages/${lang}.json`));
  const sources = chapters.map((n) => (readJson(join(ROOT, `content/chapters/ch${n}.json`)) as Chapter).scenes.flatMap((s) => linesOf(s, args["all-lines"])));
  if (!args.chapter) sources.push(quizLines, endingLines(messages.endingVoice));
  for (const lines of sources) {
    for (const { key, name } of lines) {
      if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Audio name "${name}" must be small letters, digits and -`);
      const text = textIn(messages, key, lang);
      // The ending has amounts in many short lines, so there all of them are said in full.
      const say = SPOKEN[`${lang} ${key}`] ?? (lang === "en" && key.startsWith("endingVoice.") ? sayRupees : undefined);
      const spoken = say?.(text) ?? text;
      const id = `${lang}/${name}`;
      // Two options may share one outcome and its voice, but one name must never mean two texts.
      const same = jobs.get(id);
      if (same && same.text !== text) throw new Error(`Audio name "${name}" is used for two different texts`);
      const hash = createHash("sha256").update(JSON.stringify([VOICE, LANGUAGES[lang], SAMPLE_RATE, spoken])).digest("hex");
      const file = join(ROOT, "public/audio", lang, name);
      jobs.set(id, { lang, name, text, spoken, hash, mp3: `${file}.mp3`, marks: `${file}.json` });
    }
  }
}

// ---------- Polly ----------
const polly = new PollyClient({ region: REGION, credentials: fromIni({ profile: PROFILE }), maxAttempts: 5 });
let charactersSent = 0;

async function synthesize({ lang, spoken }: Job, output: Pick<SynthesizeSpeechCommandInput, "OutputFormat" | "SampleRate" | "SpeechMarkTypes">): Promise<Uint8Array> {
  const reply = await polly.send(new SynthesizeSpeechCommand({ ...VOICE, LanguageCode: LANGUAGES[lang], TextType: "text", Text: spoken, ...output }));
  charactersSent += reply.RequestCharacters ?? spoken.length;
  const bytes = await reply.AudioStream?.transformToByteArray();
  if (!bytes?.length) throw new Error("Polly sent back nothing");
  return bytes;
}

interface Mark {
  time: number;
  type: string;
  start: number;
  end: number;
  value: string;
}
/** Polly sends one JSON object per line; a list is easier to load in the browser. */
function marksToJson(bytes: Uint8Array, { name, text, spoken }: Job): string {
  const marks: Mark[] = new TextDecoder().decode(bytes).trim().split("\n").map((row) => JSON.parse(row));
  if (spoken !== text) {
    // Back to the words on screen: "50", "rupees" becomes "Rs", "50". The times stay in order.
    for (let i = 1; i < marks.length; i++) if (marks[i].value === "rupees") [marks[i - 1].value, marks[i].value] = ["Rs", marks[i - 1].value];
    let from = 0;
    for (const mark of marks) {
      const at = text.indexOf(mark.value, from);
      if (at < 0) throw new Error(`"${mark.value}" is not in the text of ${name}`);
      from = at + mark.value.length;
      mark.start = Buffer.byteLength(text.slice(0, at));
      mark.end = Buffer.byteLength(text.slice(0, from));
    }
  }
  return JSON.stringify(marks) + "\n";
}

// ---------- run ----------
const hashes: Record<string, string> = existsSync(HASHES) ? readJson(HASHES) : {};
const saveHashes = () =>
  writeFileSync(HASHES, JSON.stringify(Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + "\n");
const todo = [...jobs].filter(([id, job]) => hashes[id] !== job.hash || !existsSync(job.mp3) || !existsSync(job.marks));

const usd = (characters: number) => `$${((characters * USD_PER_MILLION_CHARACTERS) / 1_000_000).toFixed(4)}`;
const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

function report() {
  console.log(`Characters sent:    ${charactersSent} (audio + speech marks)`);
  console.log(`Estimated cost:     ${usd(charactersSent)} at $${USD_PER_MILLION_CHARACTERS} per million, before free tier or credits`);
  let total = 0;
  for (const lang of LANGS) {
    const made = [...jobs.values()].filter((job) => job.lang === lang && existsSync(job.mp3) && existsSync(job.marks));
    const mp3 = made.reduce((sum, job) => sum + statSync(job.mp3).size, 0);
    const marks = made.reduce((sum, job) => sum + statSync(job.marks).size, 0);
    total += mp3;
    console.log(`Size of ${lang}:         ${made.length} MP3s, ${kb(mp3)} (+ ${kb(marks)} of speech marks)`);
  }
  console.log(`Total audio size:   ${kb(total)}`);
}

async function make(id: string, job: Job) {
  const [mp3, marks] = await Promise.all([
    synthesize(job, { OutputFormat: "mp3", SampleRate: SAMPLE_RATE }),
    synthesize(job, { OutputFormat: "json", SpeechMarkTypes: ["word"] }),
  ]);
  writeFileSync(job.mp3, mp3);
  writeFileSync(job.marks, marksToJson(marks, job));
  // Saved after every line, so a run that stops halfway never pays for a finished line again.
  hashes[id] = job.hash;
  saveHashes();
  console.log(`  ${id}  ${job.spoken.length} characters, ${kb(mp3.length)}`);
}

console.log(`Chapter ${chapters.join(", ")}${args.chapter ? "" : ", the quiz and the ending"}: ${jobs.size} lines, ${jobs.size - todo.length} unchanged, ${todo.length} to make`);
if (args["dry-run"]) {
  const characters = todo.reduce((sum, [, job]) => sum + job.spoken.length, 0) * REQUESTS_PER_LINE;
  console.log(`Dry run: would send about ${characters} characters, ${usd(characters)}. Nothing was sent.`);
} else {
  for (const lang of LANGS) mkdirSync(join(ROOT, "public/audio", lang), { recursive: true });
  try {
    for (let i = 0; i < todo.length; i += LINES_AT_ONCE) {
      // Lets the whole group finish before stopping on a mistake, so nothing already paid for is lost.
      const results = await Promise.allSettled(todo.slice(i, i + LINES_AT_ONCE).map(([id, job]) => make(id, job)));
      for (const result of results) if (result.status === "rejected") throw result.reason;
    }
    const made = (lang: Lang) => readdirSync(join(ROOT, "public/audio", lang)).filter((file) => file.endsWith(".mp3")).map((file) => file.slice(0, -4)).sort();
    writeFileSync(VOICES, JSON.stringify(Object.fromEntries(LANGS.map((lang) => [lang, made(lang)])), null, 2) + "\n");
  } finally {
    report();
  }
}
