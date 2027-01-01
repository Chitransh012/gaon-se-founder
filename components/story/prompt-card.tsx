"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClasses } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { askFor, joinPicks, needsText, pickLists, PROMPT_TEXT_MAX, splitPicks, type Prompt } from "@/lib/story/format";
import { cleanText, isAnswered, type Answer } from "@/lib/story/progress";
import { CoachReply } from "./coach-reply";
import { NextBar } from "./next-bar";
import { Spoken } from "./spoken";

/**
 * A question about the student's own ideas: tap an answer in each list (none, one or two), and add words in
 * Hindi, English or Hinglish. Once they wrote something, the AI coach replies under it; Next never has to wait for that.
 * `saved` (playing the chapter again) shows the earlier answer, which can't be changed, with the coach's `reply`.
 */
export function PromptCard({ prompt, texts, saved, reply, listen, onAnswer, askCoach, onNext }: {
  prompt: Prompt;
  texts: Record<string, string>;
  saved?: Answer;
  reply?: string;
  /** The button that reads the question again. */
  listen: ReactNode;
  /** Saves a new answer. */
  onAnswer: (answer: Answer) => void;
  /** Null: the coach can't be reached. */
  askCoach: () => Promise<string | null>;
  onNext: () => void;
}) {
  const t = useTranslations("player");
  const tc = useTranslations("coach");
  const locale = useLocale();
  const id = useId();
  const lists = pickLists(prompt);
  const [picks, setPicks] = useState(() => splitPicks(saved?.option ?? ""));
  const [text, setText] = useState(saved?.text ?? "");
  const [error, setError] = useState<number | "text" | null>(null); // a number: nothing is picked in that list
  const option = joinPicks(picks);
  const ask = askFor(prompt, picks);
  const [sent, setSent] = useState(Boolean(saved)); // the answer is final
  const [coach, setCoach] = useState<"idle" | "thinking" | "away" | { reply: string }>(reply ? { reply } : "idle");
  const sentAt = useRef(0);

  async function talkToCoach() {
    setCoach("thinking");
    const words = await askCoach();
    setCoach(words === null ? "away" : { reply: words });
  }
  // The coach appears below the answer, maybe under the bottom bar. Not when an old reply is just shown.
  const coachBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sentAt.current) coachBox.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [coach]);

  /** Next is always in view, but what is missing may not be: go there. */
  function showError(at: number | "text") {
    flushSync(() => setError(at));
    const text = at === "text";
    document.getElementById(text ? id : `${id}-pick-${at}`)?.scrollIntoView({ block: "center" });
    if (text) document.getElementById(id)?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (sent) {
      // The second half of a double tap must not skip the coach.
      if (event.timeStamp - sentAt.current > 600 || !sentAt.current) onNext();
      return;
    }
    const answer: Answer = { option, text: cleanText(text), language: locale };
    const missing = lists.findIndex((_, i) => !picks[i]);
    if (missing >= 0) showError(missing);
    else if (!isAnswered(prompt, answer)) showError("text");
    else {
      onAnswer(answer);
      if (!answer.text) return onNext(); // only tapped: nothing for the coach to read
      sentAt.current = event.timeStamp;
      setText(answer.text);
      setSent(true);
      void talkToCoach();
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {/* Without a list, the question still needs its place. */}
      {(lists.length ? lists : [[]]).map((list, i) => (
        <fieldset key={i} disabled={sent} aria-describedby={error === i ? `${id}-pick-${i}` : undefined} className="flex flex-col gap-3">
          <legend className="mb-3 flex flex-col gap-1">
            {i === 0 && (
              <span className="flex items-start justify-between gap-2">
                <span className="text-xl font-bold text-teal">{texts[prompt.title]}</span>
                {listen}
              </span>
            )}
            <span className="text-lg font-semibold">{i === 0 || !prompt.also ? <Spoken text={texts[prompt.question]} audio={prompt.audio} /> : <Spoken text={texts[prompt.also.question]} audio={prompt.also.audio} />}</span>
            {i === 0 && !sent && <span className="text-sm font-normal text-text-muted">{lists.length > 0 && t(lists.length > 1 ? "tapEach" : "tapAnswer")} {t("noWrong")}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {list.map((o) => (
              <label
                key={o.id}
                className={
                  "flex min-h-tap cursor-pointer items-center rounded-control border border-border-strong bg-surface-2 px-4 py-2 font-semibold " +
                  "has-checked:border-teal has-checked:bg-info-tint has-checked:text-info has-checked:shadow-glow-teal " +
                  "has-disabled:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
                }
              >
                <input type="radio" name={`${id}-option-${i}`} value={o.id} checked={picks[i] === o.id} onChange={() => { setPicks(lists.map((_, j) => (j === i ? o.id : picks[j] ?? ""))); setError(null); }} className="sr-only" />
                {texts[o.text]}
              </label>
            ))}
          </div>
          {error === i && <p id={`${id}-pick-${i}`} role="alert" className="text-sm text-danger">{t("pickFirst")}</p>}
        </fieldset>
      ))}
      <FieldShell id={id} label={texts[ask]} helper={sent ? undefined : t("writeHelp")} error={error === "text" ? t("writeLine") : undefined}>
        <textarea
          id={id}
          name="answer"
          rows={2}
          maxLength={PROMPT_TEXT_MAX}
          value={text}
          onChange={(e) => { setText(e.target.value); setError(null); }}
          readOnly={sent}
          aria-required={needsText(prompt, option) || undefined}
          aria-invalid={error === "text" || undefined}
          aria-describedby={error === "text" ? `${id}-error` : sent ? undefined : `${id}-helper`}
          className={cn(inputClasses, "min-h-20 scroll-mb-44 resize-none py-3")}
        />
      </FieldShell>
      {sent && text && (
        <div ref={coachBox}>
          {coach === "idle" ? (
            <Button variant="teal" className="w-full" onClick={talkToCoach} icon={<Sparkles className="size-5" aria-hidden="true" />}>{tc("ask")}</Button>
          ) : (
            <CoachReply reply={coach === "thinking" ? null : coach === "away" ? tc("away") : coach.reply} />
          )}
        </div>
      )}
      <NextBar>
        <Button type="submit" variant={coach === "thinking" ? "secondary" : "primary"} size="lg" className="w-full">
          {t("next")}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Button>
      </NextBar>
    </form>
  );
}
