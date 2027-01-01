"use client";

import { ArrowRight, CircleAlert, CircleCheck, Flag, ListChecks, Map as MapIcon, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { NextBar } from "@/components/story/next-bar";
import { ListenButton, Spoken } from "@/components/story/spoken";
import { Button, ButtonLink } from "@/components/ui/button";
import { FieldShell, inputClasses, pickClasses } from "@/components/ui/field";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { QUESTIONS, toNumber, type Phase, type QuizAnswers, type QuizQuestion } from "@/lib/quiz/quiz";
import { PROMPT_TEXT_MAX } from "@/lib/story/format";
import { shuffled } from "@/lib/story/mix";
import { cleanText } from "@/lib/story/progress";
import { useNarration, type SpokenLine } from "@/lib/story/use-narration";
import { useHydrated } from "@/lib/use-hydrated";

// A little longer than the server needs at most (15 s for the AI, plus the database).
const TIMEOUT_MS = 25_000;
// The Next button stays in the same place: the second half of a double tap must not answer the next question.
const DOUBLE_TAP_MS = 350;
type Saved = "ok" | "offline" | "paused" | "signedOut";

async function send(studentId: string, phase: Phase, answers: QuizAnswers): Promise<Saved> {
  try {
    const reply = await fetch("/api/quiz", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentId, phase, answers }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (reply.ok) return "ok";
    if (reply.status === 423) return "paused";
    // Signed out, or a classmate has signed in on this phone.
    if (reply.status === 401 || reply.status === 409) return "signedOut";
  } catch {
    /* no internet, or too slow */
  }
  return "offline";
}

/** Three questions, one at a time. It never says which answers are right: the same questions come again after the story. */
export function QuizPlayer({ studentId, phase, texts, voices }: { studentId: string; phase: Phase; texts: Record<string, string>; voices: string[] }) {
  const t = useTranslations("quiz");
  const tp = useTranslations("player");
  const router = useRouter();
  const ready = useHydrated();
  const id = useId();
  const [at, setAt] = useState(-1); // -1: the start, 3: finished
  const [given, setGiven] = useState<Record<keyof QuizAnswers, string>>({ earn: "", pen: "", problem: "" });
  const [missing, setMissing] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<"offline" | "paused" | null>(null);

  // Classmates see the options in different orders, and the same student another one after the story.
  const optionsOf = (q: QuizQuestion) => shuffled(q.options ?? [], `${studentId}/quiz-${phase}`, (o) => o.id);
  const linesOf = (q: QuizQuestion | undefined): SpokenLine[] => (q ? [q, ...optionsOf(q)] : []);
  const question = QUESTIONS[at] as QuizQuestion | undefined;
  const { say, stop, hasVoice } = useNarration({ texts, voices, onScreen: linesOf(question), soon: [...linesOf(QUESTIONS[at]), ...linesOf(QUESTIONS[at + 1])].map((l) => l.audio) });

  const panel = useRef<HTMLDivElement>(null);
  const lastTap = useRef(-DOUBLE_TAP_MS);
  useEffect(() => {
    if (at >= 0) panel.current?.focus({ preventScroll: true });
  }, [at]);

  function open(next: number) {
    window.scrollTo(0, 0);
    setMissing(false);
    setAt(next);
    say(linesOf(QUESTIONS[next]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!question || sending || event.timeStamp - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = event.timeStamp;
    const value = given[question.id];
    const answered = question.type === "number" ? toNumber(value) !== null : cleanText(value) !== "";
    if (!answered) {
      setMissing(true);
      if (question.type !== "pick") document.getElementById(id)?.focus();
      return;
    }
    if (at + 1 < QUESTIONS.length) return open(at + 1);
    stop();
    setSending(true);
    setFailed(null);
    const saved = await send(studentId, phase, { earn: given.earn, pen: toNumber(given.pen) ?? 0, problem: given.problem });
    setSending(false);
    if (saved === "ok") open(QUESTIONS.length);
    else if (saved === "signedOut") router.replace("/student/join");
    else setFailed(saved);
  }

  const answer = (value: string) => {
    if (question) setGiven({ ...given, [question.id]: value });
    setMissing(false);
  };

  if (!question) {
    const finished = at >= QUESTIONS.length;
    const Icon = finished ? CircleCheck : ListChecks;
    return (
      <div ref={panel} tabIndex={-1} className="flex flex-col items-center gap-4 rounded-card border border-teal/40 bg-surface px-4 py-8 text-center shadow-glow-teal focus:outline-none">
        <span className={cn("flex size-20 items-center justify-center rounded-full", finished ? "bg-success-tint text-success" : "bg-info-tint text-info")}>
          <Icon className="size-10" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold text-balance">{t(`${phase}.${finished ? "doneTitle" : "title"}`)}</h1>
        <p className="max-w-md text-lg text-text-muted">{t(`${phase}.${finished ? "doneText" : "text"}`)}</p>
        {finished ? (
          // After the final quiz the founder plan comes next.
          phase === "after" ? (
            <ButtonLink href="/student/ending" variant="primary" size="lg" className="w-full sm:w-auto" icon={<Flag className="size-5" aria-hidden="true" />}>{t("toPlan")}</ButtonLink>
          ) : (
            <ButtonLink href="/student/map" variant="primary" size="lg" className="w-full sm:w-auto" icon={<MapIcon className="size-5" aria-hidden="true" />}>{t("toMap")}</ButtonLink>
          )
        ) : (
          <Button
            variant="primary"
            size="lg"
            className="w-full sm:w-auto sm:min-w-60"
            disabled={!ready}
            onClick={(event) => {
              lastTap.current = event.timeStamp;
              open(0);
            }}
            icon={<Play className="size-5" aria-hidden="true" />}
          >
            {tp("start")}
          </Button>
        )}
      </div>
    );
  }

  const error = missing ? t(`${question.id}.missing`) : undefined;
  const notice = failed ? t(failed) : question.type === "pick" && error;
  const described = error ? `${id}-error` : undefined;
  const heading = (
    <span className="flex items-start justify-between gap-2">
      <span id={`${id}-question`} className="text-xl font-bold"><Spoken text={texts[question.text]} audio={question.audio} /></span>
      {hasVoice && <ListenButton onClick={() => say(linesOf(question))} />}
    </span>
  );
  return (
    <div ref={panel} tabIndex={-1} className="flex flex-col gap-4 focus:outline-none">
      <h1 className="text-sm font-semibold text-teal">{t(`${phase}.name`)}</h1>
      <ProgressBar value={(at / QUESTIONS.length) * 100} label={t("step", { n: at + 1, total: QUESTIONS.length })} showValue={false} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div key={question.id} className="flex flex-col gap-5 rounded-card border border-teal/40 bg-surface px-4 py-5 shadow-glow-teal transition-[opacity,transform] duration-200 ease-out starting:translate-y-2 starting:opacity-0 sm:px-6">
          {question.id === "problem" ? (
            <fieldset disabled={sending} aria-describedby={described}>
              <legend className="mb-4 w-full">{heading}</legend>
              <div className="flex flex-col gap-2.5">
                {optionsOf(question).map((o) => (
                  <label key={o.id} className={pickClasses}>
                    <input type="radio" name={id} value={o.id} checked={given[question.id] === o.id} onChange={() => answer(o.id)} className="sr-only" />
                    <span><Spoken text={texts[o.text]} audio={o.audio} /></span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <>
              <h2>{heading}</h2>
              <FieldShell id={id} label={t(`${question.id}.label`)} helper={t(`${question.id}.help`)} error={error}>
                {question.type === "number" ? (
                  <input
                    id={id}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    value={given[question.id]}
                    onChange={(e) => answer(e.target.value.replace(/[^\d०-९]/g, ""))}
                    aria-invalid={missing || undefined}
                    aria-describedby={described ?? `${id}-helper`}
                    className={cn(inputClasses, "h-14! max-w-40 scroll-mb-44 text-2xl! font-bold tabular-nums")}
                  />
                ) : (
                  <textarea
                    id={id}
                    rows={2}
                    maxLength={PROMPT_TEXT_MAX}
                    value={given[question.id]}
                    onChange={(e) => answer(e.target.value)}
                    aria-invalid={missing || undefined}
                    aria-describedby={described ?? `${id}-helper`}
                    className={cn(inputClasses, "min-h-24 scroll-mb-44 resize-none py-3 text-lg!")}
                  />
                )}
              </FieldShell>
            </>
          )}
        </div>
        <NextBar>
          {/* Above the button: anywhere else it could be hidden behind it on a phone. */}
          {notice && (
            <p id={`${id}-error`} role="alert" className="mb-3 flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
              <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {notice}
            </p>
          )}
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={sending} loadingLabel={t("saving")}>
            {at + 1 < QUESTIONS.length ? tp("next") : t("finish")}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </NextBar>
      </form>
    </div>
  );
}
