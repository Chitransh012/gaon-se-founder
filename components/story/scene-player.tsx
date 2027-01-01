"use client";

import { ArrowRight, Lightbulb, Map as MapIcon, RotateCcw, Trophy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { askCoach } from "@/lib/story/ask-coach";
import { hasStage, jobLines, type Chapter, type Option, type PromptType } from "@/lib/story/format";
import { mixOptions } from "@/lib/story/mix";
import { outbox } from "@/lib/story/outbox";
import { addPick, mergeStory, POINTS_PER_CHOICE, type Answer, type StoryProgress } from "@/lib/story/progress";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { useSound } from "@/lib/sound";
import { JobCard } from "./job-card";
import { LessonCard } from "./lesson-card";
import { NextBar } from "./next-bar";
import { PromptCard } from "./prompt-card";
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

/** talk: bubbles, options, a lesson, a job or a prompt. again: a gentle outcome. won: a short celebration. end: finished. */
type Step = "talk" | "again" | "won" | "end";

// Longer than an accidental double tap, too short to feel.
const DOUBLE_TAP_MS = 350;
const CELEBRATE_MS = 1800;

function Playing({ studentId, chapter, texts, names, voices, saved, replies }: ScenePlayerProps) {
  const t = useTranslations("player");
  const tc = useTranslations("chapter");
  const tu = useTranslations("ui");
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
  const [step, setStep] = useState<Step>("talk");
  const [picked, setPicked] = useState<Option | null>(null);
  const [tried, setTried] = useState<string[]>([]);

  const scene = scenes[index];
  const stage = hasStage(scene) ? scene : null;
  const line = stage?.bubbles[bubble];
  const lastBubble = !stage || bubble === stage.bubbles.length - 1;
  const choosing = step === "talk" && scene.type === "choice" && lastBubble;

  const speech =
    step === "again" || step === "won" ? [picked?.audio]
    : step === "end" ? []
    : scene.type === "lesson" ? scene.points.map((p) => p.audio)
    : scene.type === "job" ? jobLines(scene).map((l) => l.audio)
    : scene.type === "prompt" ? [scene.prompt.audio, scene.prompt.also?.audio]
    : [line?.audio];
  useVoice(speech, voices);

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
  }

  // The options appear where Next was, so a double tap must not choose one.
  const lastTap = useRef(-DOUBLE_TAP_MS);
  function tap(event: MouseEvent, act: () => void) {
    if (event.timeStamp - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = event.timeStamp;
    act();
  }

  function next() {
    if (!lastBubble) return setBubble(bubble + 1);
    save(index + 1);
    open(index + 1);
  }

  function answer(given: Answer) {
    if (scene.type !== "prompt") return;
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
  }

  // After the celebration the story moves on by itself, unless there is something to read.
  // It is saved already.
  const movesOn = step === "won" && !picked?.outcome;
  useEffect(() => {
    if (!movesOn) return;
    const timer = setTimeout(() => open(index + 1), CELEBRATE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open() only sets state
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
        {scene.type === "lesson" && <LessonCard scene={scene} texts={texts} />}
        {scene.type === "job" && <JobCard key={scene.id} scene={scene} texts={texts} />}
        {scene.type === "prompt" && (
          <PromptCard
            key={scene.id}
            prompt={scene.prompt}
            texts={texts}
            saved={replay ? story.prompts[scene.prompt.type] : undefined}
            reply={replies[scene.prompt.type]}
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
              "relative rounded-card px-4 py-3 transition-[opacity,transform] duration-200 ease-out starting:translate-y-2 starting:opacity-0",
              // The storyteller's lines look different from what a character says.
              line.speaker ? "bg-text text-ink" : "border border-teal/40 bg-surface",
              !choosing && "min-h-28",
            )}
          >
            {line.speaker && (
              <>
                <span aria-hidden="true" className="absolute -top-2 size-5 -translate-x-1/2 rotate-45 bg-text" style={{ left: `${placeOf(stage, speaker)}%` }} />
                <p className="relative text-sm font-bold text-ink/70">{names[line.speaker]}</p>
              </>
            )}
            <p className="relative text-lg font-semibold">{texts[line.text]}</p>
          </div>
        )}
        {step === "again" && picked?.outcome && (
          <div className="flex min-h-28 items-start gap-3 rounded-card border border-violet/40 bg-ai-tint px-4 py-3">
            <Lightbulb className="mt-1 size-6 shrink-0 text-amber" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-violet">{t("thinkAgain")}</p>
              <p className="text-lg">{texts[picked.outcome]}</p>
            </div>
          </div>
        )}
        {step === "won" && (
          <div className="flex min-h-28 flex-col items-center justify-center rounded-card border border-success/40 bg-success-tint px-4 py-3 text-center">
            <p className="text-xl font-bold text-success">{t("wellDone")}</p>
            {!replay && <p className="text-3xl font-bold text-amber">{t("plusPoints", { points: POINTS_PER_CHOICE })}</p>}
            {picked?.outcome && <p className="mt-1 text-lg">{texts[picked.outcome]}</p>}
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
      {step === "again" && (
        <Button variant="primary" size="lg" className="w-full" onClick={(e) => tap(e, () => setStep("talk"))} icon={<RotateCcw className="size-5" aria-hidden="true" />}>
          {t("tryAgain")}
        </Button>
      )}
      {((step === "talk" && !choosing && scene.type !== "prompt") || (step === "won" && !movesOn)) && (stage ? nextButton : <NextBar>{nextButton}</NextBar>)}
    </div>
  );
}

/** Plays the voices there are, one after the other, if the sound is on. A missing file or a phone that refuses sound is fine. */
function useVoice(names: (string | undefined)[], voices: string[]) {
  const locale = useLocale();
  const on = useSound();
  const files = on ? names.filter((name) => name && voices.includes(name)).map((name) => `/audio/${locale}/${name}.mp3`).join(" ") : "";
  useEffect(() => {
    if (!files) return;
    const queue = files.split(" ");
    const audio = new Audio();
    const next = () => {
      const file = queue.shift();
      if (!file) return;
      audio.src = file;
      audio.play().catch(() => undefined);
    };
    audio.addEventListener("ended", next);
    next();
    return () => {
      audio.removeEventListener("ended", next);
      audio.pause();
    };
  }, [files]);
}
