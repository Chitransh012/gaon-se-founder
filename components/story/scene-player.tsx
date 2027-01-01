"use client";

import { ArrowRight, Lightbulb, Map as MapIcon, Play, RotateCcw, Trophy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { askCoach } from "@/lib/story/ask-coach";
import { audioNames, hasStage, jobLines, voiceFile, type Bubble, type Chapter, type Option, type PromptType, type Scene } from "@/lib/story/format";
import { mixOptions } from "@/lib/story/mix";
import { play, preload, stop } from "@/lib/story/narrator";
import { outbox } from "@/lib/story/outbox";
import { addPick, mergeStory, POINTS_PER_CHOICE, type Answer, type StoryProgress } from "@/lib/story/progress";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { isOn, subscribe as onSoundSwitch, useSound } from "@/lib/sound";
import { JobCard } from "./job-card";
import { LessonCard } from "./lesson-card";
import { NextBar } from "./next-bar";
import { PromptCard } from "./prompt-card";
import { ListenButton, Spoken } from "./spoken";
import { placeOf, Stage } from "./stage";

export interface ScenePlayerProps {
  studentId: string;
  chapter: Chapter;
  /** This chapter's texts and the characters' names, in the student's language. */
  texts: Record<string, string>;
  names: Record<string, string>;
  /** Voice files that exist in this language. Others are skipped without a word. */
  voices: string[];
  /** What the database has. */
  saved: StoryProgress;
  /** The coach's replies so far, shown when the chapter is played again. */
  replies: Partial<Record<PromptType, string>>;
}

/** Plays one chapter from content/chapters/ch<n>.json, scene by scene. */
export function ScenePlayer(props: ScenePlayerProps) {
  const t = useTranslations("player");
  // Where to resume can depend on a save that is still on this phone, so wait for the browser.
  if (!useHydrated()) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-[max(12rem,min(75vw,31dvh))] animate-pulse rounded-card bg-surface-2 sm:aspect-video sm:h-auto" />
        <p role="status" className="text-text-muted">{t("loading")}</p>
      </div>
    );
  }
  return <Playing {...props} />;
}

/** start: a Start button, because phones only allow sound after a tap. talk: bubbles, options, a lesson, a job or a prompt. again: a gentle outcome. won: a short celebration. end: finished. */
type Step = "start" | "talk" | "again" | "won" | "end";

// Longer than an accidental double tap, too short to feel.
const DOUBLE_TAP_MS = 350;
const CELEBRATE_MS = 1800;

function Playing({ studentId, chapter, texts, names, voices, saved, replies }: ScenePlayerProps) {
  const t = useTranslations("player");
  const tc = useTranslations("chapter");
  const tu = useTranslations("ui");
  const locale = useLocale();
  const n = chapter.chapter;

  const [story, setStory] = useState<StoryProgress>(() => {
    const waiting = outbox.pending(studentId, n);
    return waiting ? mergeStory(chapter, saved, waiting) : saved;
  });
  // Playing a finished chapter again starts at the beginning and saves nothing.
  const [replay] = useState(story.completed);
  // ...and shows the student's answers. A prompt they never saw is left out: it couldn't be saved.
  const [scenes] = useState(() => (replay ? chapter.scenes.filter((s) => s.type !== "prompt" || story.prompts[s.prompt.type]) : chapter.scenes));
  const [index, setIndex] = useState(() => (replay ? 0 : Math.max(0, scenes.findIndex((s) => s.id === story.lastScene))));
  const [bubble, setBubble] = useState(0);
  const [step, setStep] = useState<Step>("start");
  const [picked, setPicked] = useState<Option | null>(null);
  const [tried, setTried] = useState<string[]>([]);

  const scene = scenes[index];
  const stage = hasStage(scene) ? scene : null;
  const line = stage?.bubbles[bubble];
  const lastBubble = !stage || bubble === stage.bubbles.length - 1;
  const choosing = step === "talk" && scene.type === "choice" && lastBubble;

  // ---------- voices ----------
  /** Call this directly in a tap handler (see lib/story/narrator.ts). Without a voice, or with the sound off, it only stops the last one. */
  function say(lines: { text: string; audio?: string }[]) {
    play(isOn() ? lines.flatMap((l) => (l.audio && voices.includes(l.audio) ? [{ file: voiceFile(locale, l.audio), text: texts[l.text] }] : [])) : []);
  }
  const outcomeOf = (option: Option | null) => (option?.outcome ? [{ text: option.outcome, audio: option.audio }] : []);
  const onScreen = step === "start" || step === "end" ? [] : step === "talk" ? linesOf(scene, bubble) : outcomeOf(picked);
  const listen = onScreen.some((l) => l.audio && voices.includes(l.audio)) && <ListenButton dark={step === "talk" && Boolean(line?.speaker)} onClick={() => say(onScreen)} />;

  // The switch in the header: off stops the voice at once, on reads what is on screen.
  const readScreen = useRef(() => {});
  useEffect(() => {
    readScreen.current = () => say(onScreen);
  });
  useEffect(() => onSoundSwitch(() => readScreen.current()), []);
  useEffect(() => stop, []);

  // This scene's voices, then the next one's. Not with the sound off: that would waste the student's data.
  const sound = useSound();
  useEffect(() => {
    if (sound) void preload(scenes.slice(index, index + 2).flatMap(audioNames).filter((name) => name !== undefined).filter((name) => voices.includes(name)).map((name) => voiceFile(locale, name)));
  }, [sound, scenes, index, voices, locale]);

  /** Remembers progress on this phone at once, then sends it. */
  function save(next: number, added: Partial<Pick<StoryProgress, "choices" | "prompts">> = {}) {
    if (replay) return;
    const update = { choices: story.choices, prompts: story.prompts, ...added, lastScene: scenes[Math.min(next, scenes.length - 1)].id, completed: next >= scenes.length };
    setStory(mergeStory(chapter, story, update));
    outbox.put(studentId, n, update);
  }

  function open(next: number) {
    // A long card may have been scrolled; the next scene starts at its top.
    window.scrollTo(0, 0);
    setPicked(null);
    setTried([]);
    setBubble(0);
    if (next < scenes.length) setIndex(next);
    setStep(next < scenes.length ? "talk" : "end");
    say(next < scenes.length ? linesOf(scenes[next], 0) : []);
  }

  // The options appear where Next was, so a double tap must not choose one.
  const lastTap = useRef(-DOUBLE_TAP_MS);
  function tap(event: MouseEvent, act: () => void) {
    if (event.timeStamp - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = event.timeStamp;
    act();
  }

  function next() {
    if (!lastBubble) {
      setBubble(bubble + 1);
      return say(linesOf(scene, bubble + 1));
    }
    save(index + 1);
    open(index + 1);
  }

  function answer(given: Answer) {
    if (scene.type !== "prompt") return;
    stop();
    // Saved as "on to the next scene" already, so nothing is lost if the phone closes while the coach thinks.
    save(index + 1, { prompts: { ...story.prompts, [scene.prompt.type]: given } });
  }

  function choose(option: Option) {
    if (scene.type !== "choice") return;
    const { no } = scene.choice;
    save(option.best ? index + 1 : index, { choices: { ...story.choices, [no]: addPick(story.choices[no], option.id) } });
    setPicked(option);
    if (!option.best) setTried([...tried, option.id]);
    setStep(option.best ? "won" : "again");
    say(outcomeOf(option));
  }

  /** Start, and "Try again": shows the lines of this scene and reads them. */
  function talk() {
    setStep("talk");
    say(linesOf(scene, bubble));
  }

  // After the celebration the story moves on by itself, unless there is something to read.
  // It is saved already.
  const movesOn = step === "won" && !picked?.outcome;
  useEffect(() => {
    if (!movesOn) return;
    const timer = setTimeout(() => open(index + 1), CELEBRATE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open() only sets state and reads the next line
  }, [movesOn, index]);

  // When the button that was tapped is gone, keep keyboard and screen reader users in the story.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body && lastTap.current > 0) panel.current?.focus({ preventScroll: true });
  }, [step, index, choosing]);

  if (step === "end") {
    return (
      <div ref={panel} tabIndex={-1} className="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-4 py-8 text-center shadow-card focus:outline-none">
        <span className="flex size-20 items-center justify-center rounded-full bg-warning-tint text-amber">
          <Trophy className="size-10" aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-bold">{t("doneTitle", { n })}</h2>
        <p className="text-lg text-amber">{t("donePoints", { points: story.points })}</p>
        <ButtonLink href="/student/map" variant="primary" size="lg" className="w-full sm:w-auto" icon={<MapIcon className="size-5" aria-hidden="true" />}>
          {tc("backToMap")}
        </ButtonLink>
      </div>
    );
  }

  const nextButton = (
    <Button variant="primary" size="lg" className="w-full" onClick={(e) => tap(e, step === "won" ? () => open(index + 1) : next)}>
      {t("next")}
      <ArrowRight className="size-5" aria-hidden="true" />
    </Button>
  );
  const speaker = stage && line?.speaker ? stage.characters.findIndex((c) => c.id === line.speaker) : -1;
  return (
    <div className="flex flex-col gap-4 max-sm:gap-3">
      <div className="flex items-end gap-4">
        <div className="min-w-0 flex-1">
          <ProgressBar value={((index + (step === "won" ? 1 : 0)) / scenes.length) * 100} label={t("scene", { n: index + 1, total: scenes.length })} showValue={false} />
        </div>
        <Badge tone="warning" icon={false}>{tu("pointsStar", { points: story.points })}</Badge>
      </div>
      {replay && <p className="text-sm text-text-muted">{t("replay")}</p>}

      {stage && <Stage scene={stage} bubble={bubble} texts={texts} picked={step === "again" || step === "won" ? picked ?? undefined : undefined} celebrate={step === "won"} />}

      <div ref={panel} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {step === "start" && (
          <div className="flex min-h-28 items-center justify-center rounded-card border border-teal/40 bg-surface px-4 py-3 text-center">
            <p className="text-lg font-semibold">{t("ready")}</p>
          </div>
        )}
        {step !== "start" && scene.type === "lesson" && <LessonCard scene={scene} texts={texts} listen={listen} />}
        {step !== "start" && scene.type === "job" && <JobCard key={scene.id} scene={scene} texts={texts} listen={listen} />}
        {step !== "start" && scene.type === "prompt" && (
          <PromptCard
            key={scene.id}
            prompt={scene.prompt}
            texts={texts}
            saved={replay ? story.prompts[scene.prompt.type] : undefined}
            reply={replies[scene.prompt.type]}
            listen={listen}
            onAnswer={answer}
            askCoach={() => askCoach(studentId, n, scene.prompt.type)}
            onNext={() => open(index + 1)}
          />
        )}
        {step === "talk" && stage && line && (
          // A new key for each line, so it slides in.
          <div
            key={`${scene.id} ${bubble}`}
            className={cn(
              "relative flex items-start gap-1 rounded-card py-3 pr-2 pl-4 transition-[opacity,transform] duration-200 ease-out starting:translate-y-2 starting:opacity-0",
              // The storyteller's lines look different from what a character says.
              line.speaker ? "bg-text text-ink" : "border border-teal/40 bg-surface",
              !choosing && "min-h-28",
            )}
          >
            {line.speaker && (
              <span aria-hidden="true" className="absolute -top-2 size-5 -translate-x-1/2 rotate-45 bg-text" style={{ left: `${placeOf(stage, speaker)}%` }} />
            )}
            <div className="relative min-w-0 flex-1">
              {line.speaker && <p className="text-sm font-bold text-ink/70">{names[line.speaker]}</p>}
              <p className="text-lg font-semibold"><Spoken text={texts[line.text]} audio={line.audio} /></p>
            </div>
            <div className="relative flex">{listen}</div>
          </div>
        )}
        {step === "again" && picked?.outcome && (
          <div className="flex min-h-28 items-start gap-3 rounded-card border border-violet/40 bg-ai-tint py-3 pr-2 pl-4">
            <Lightbulb className="mt-1 size-6 shrink-0 text-amber" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-violet">{t("thinkAgain")}</p>
              <p className="text-lg"><Spoken text={texts[picked.outcome]} audio={picked.audio} /></p>
            </div>
            {listen}
          </div>
        )}
        {step === "won" && (
          <div className="relative flex min-h-28 flex-col items-center justify-center rounded-card border border-success/40 bg-success-tint px-4 py-3 text-center">
            <div className="absolute top-3.5 right-1">{listen}</div>
            <p className="text-xl font-bold text-success">{t("wellDone")}</p>
            {!replay && <p className="text-3xl font-bold text-amber">{t("plusPoints", { points: POINTS_PER_CHOICE })}</p>}
            {picked?.outcome && <p className="mt-1 text-lg"><Spoken text={texts[picked.outcome]} audio={picked.audio} /></p>}
          </div>
        )}
      </div>

      {choosing && scene.type === "choice" && (
        <div role="group" aria-label={t("chooseTitle")} className="flex flex-col gap-3">
          {mixOptions(scene, studentId, n).map((option) => {
            const used = tried.includes(option.id);
            return (
              <Button key={option.id} size="lg" disabled={used} onClick={(e) => tap(e, () => choose(option))} className="w-full bg-surface-2 py-2">
                <span className="flex-1 text-left text-base sm:text-lg">{texts[option.text]}</span>
                {used && <span className="text-sm">{t("tried")}</span>}
              </Button>
            );
          })}
        </div>
      )}
      {step === "start" && (
        <Button variant="primary" size="lg" className="w-full" onClick={(e) => tap(e, talk)} icon={<Play className="size-5" aria-hidden="true" />}>
          {t("start")}
        </Button>
      )}
      {step === "again" && (
        <Button variant="primary" size="lg" className="w-full" onClick={(e) => tap(e, talk)} icon={<RotateCcw className="size-5" aria-hidden="true" />}>
          {t("tryAgain")}
        </Button>
      )}
      {((step === "talk" && !choosing && scene.type !== "prompt") || (step === "won" && !movesOn)) && (stage ? nextButton : <NextBar>{nextButton}</NextBar>)}
    </div>
  );
}

/** What is read out when this bubble, or this card, appears. */
function linesOf(scene: Scene, bubble: number): Pick<Bubble, "text" | "audio">[] {
  if (scene.type === "lesson") return scene.points;
  if (scene.type === "job") return jobLines(scene);
  if (scene.type === "prompt") {
    const { question, audio, also } = scene.prompt;
    return [{ text: question, audio }, ...(also ? [{ text: also.question, audio: also.audio }] : [])];
  }
  return [scene.bubbles[bubble]];
}
