"use client";

// Reads the story out: one voice at a time, in one shared audio element.
//
// Phones only allow sound that starts in a tap. So call play() directly in a tap handler, never in an
// effect or after an await. Once a tap has started this element, the browser lets it play the next
// lines too; a new element for each line would be blocked on iPhones.
//
// Nothing here ever shows an error: if a file is missing or the phone refuses, the text is still there.
import { useSyncExternalStore } from "react";
import { beats, type Beat, type Mark } from "./words";

export interface VoiceLine {
  /** Path without ending: "/audio/hi/ch1-problem-didi1". */
  file: string;
  /** What is on screen. */
  text: string;
}

async function get(url: string) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`${reply.status}`);
  return reply;
}
/** Loads each file once. A failed one is tried again next time. */
function store<T>(read: (file: string) => Promise<T>) {
  const ready = new Map<string, T>();
  const busy = new Map<string, Promise<void>>();
  return {
    now: (file: string) => ready.get(file),
    load(file: string): Promise<void> {
      if (ready.has(file)) return Promise.resolve();
      const loading = busy.get(file) ?? read(file).then((value) => void ready.set(file, value), () => undefined).finally(() => busy.delete(file));
      busy.set(file, loading);
      return loading;
    },
  };
}
const sounds = store(async (file) => URL.createObjectURL(await (await get(`${file}.mp3`)).blob()));
const marks = store(async (file) => (await (await get(`${file}.json`)).json()) as Mark[]);

// Slow internet: a voice is asked for, but not here yet.
let waiting = false;
let wanted: string[] = [];
let loading = false;
/**
 * Loads voices before they are needed, one after the other: kind to slow internet. A new list replaces the old
 * one, so voices of scenes that are over don't hold up the next ones.
 */
export function preload(files: string[]) {
  wanted = [...files];
  void loadNext();
}
async function loadNext() {
  // A voice that is being waited for gets the whole connection; this goes on when it plays.
  if (loading || waiting) return;
  const file = wanted.shift();
  if (!file) return;
  loading = true;
  await Promise.all([sounds.load(file), marks.load(file)]);
  loading = false;
  void loadNext();
}

// ---------- playing ----------
let audio: HTMLAudioElement | null = null;
let now: VoiceLine | null = null;
let queue: VoiceLine[] = [];
let steps: Beat[] | null = null;
let frame = 0;

/** Starts reading these lines, one after the other, and stops what was playing. */
export function play(lines: VoiceLine[]) {
  stop();
  queue = [...lines];
  next();
}

export function stop() {
  cancelAnimationFrame(frame);
  queue = [];
  now = null;
  light(null);
  wait(false);
  audio?.pause();
}

function next() {
  cancelAnimationFrame(frame);
  light(null);
  steps = null;
  now = queue.shift() ?? null;
  wait(now !== null);
  if (!now) return;
  void marks.load(now.file);
  audio ??= createAudio();
  audio.src = sounds.now(now.file) ?? `${now.file}.mp3`;
  audio.play().catch((e) => { if ((e as Error).name === "NotAllowedError") wait(false); });
}

function createAudio() {
  const el = new Audio();
  // The checks skip a late message about the line before.
  el.addEventListener("ended", () => { if (el.ended) next(); });
  el.addEventListener("error", () => { if (el.error) next(); });
  el.addEventListener("playing", () => { wait(false); cancelAnimationFrame(frame); follow(); });
  el.addEventListener("waiting", () => { if (now) wait(true); });
  return el;
}

/** Runs while a voice plays and lights the word being spoken. */
function follow() {
  if (!now || !audio || audio.paused) return;
  const loaded = marks.now(now.file);
  if (loaded) {
    steps ??= beats(now.text, loaded);
    const ms = audio.currentTime * 1000;
    const step = steps.filter((s) => s.time <= ms).pop();
    if (step && lit?.beat !== step) light({ file: now.file, beat: step });
  }
  frame = requestAnimationFrame(follow);
}

// ---------- the lit words ----------
let lit: { file: string; beat: Beat } | null = null;
const listeners = new Set<() => void>();
function light(value: typeof lit) {
  if (lit === value) return;
  lit = value;
  listeners.forEach((listener) => listener());
}
function wait(value: boolean) {
  if (waiting === value) return;
  waiting = value;
  listeners.forEach((listener) => listener());
  if (!waiting) void loadNext();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** The words of this voice being spoken right now, or null. */
export const useBeat = (file: string | null) => useSyncExternalStore(subscribe, () => (lit && lit.file === file ? lit.beat : null), () => null);

/** True while a voice is still loading. */
export const useVoiceLoading = () => useSyncExternalStore(subscribe, () => waiting, () => false);
