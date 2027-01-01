"use client";

import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClasses } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { joinPicks, needsText, pickLists, PROMPT_TEXT_MAX, splitPicks, type Prompt } from "@/lib/story/format";
import { cleanText, isAnswered, type Answer } from "@/lib/story/progress";
import { NextBar } from "./next-bar";

/**
 * A question about the student's own ideas: tap an answer in each list (none, one or two), and add words in
 * Hindi, English or Hinglish. `saved` (playing the chapter again) shows the earlier answer, which can't be changed.
 */
export function PromptCard({ prompt, texts, saved, onDone }: {
  prompt: Prompt;
  texts: Record<string, string>;
  saved?: Answer;
  onDone: (answer: Answer) => void;
}) {
  const t = useTranslations("player");
  const locale = useLocale();
  const id = useId();
  const lists = pickLists(prompt);
  const [picks, setPicks] = useState(() => splitPicks(saved?.option ?? ""));
  const [text, setText] = useState(saved?.text ?? "");
  const [error, setError] = useState<number | "text" | null>(null); // a number: nothing is picked in that list
  const option = joinPicks(picks);
  const ask = lists.flatMap((list, i) => list.find((o) => o.id === picks[i])?.ask ?? [])[0] ?? prompt.ask;

  /** Next is always in view, but what is missing may not be: go there. */
  function showError(at: number | "text") {
    flushSync(() => setError(at));
    const text = at === "text";
    document.getElementById(text ? id : `${id}-pick-${at}`)?.scrollIntoView({ block: "center" });
    if (text) document.getElementById(id)?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const answer: Answer = { option, text: cleanText(text), language: locale };
    const missing = lists.findIndex((_, i) => !picks[i]);
    if (saved) onDone(saved);
    else if (missing >= 0) showError(missing);
    else if (!isAnswered(prompt, answer)) showError("text");
    else onDone(answer);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {/* Without a list, the question still needs its place. */}
      {(lists.length ? lists : [[]]).map((list, i) => (
        <fieldset key={i} disabled={Boolean(saved)} aria-describedby={error === i ? `${id}-pick-${i}` : undefined} className="flex flex-col gap-3">
          <legend className="mb-3 flex flex-col gap-1">
            {i === 0 && <span className="text-xl font-bold text-teal">{texts[prompt.title]}</span>}
            <span className="text-lg font-semibold">{texts[i === 0 || !prompt.also ? prompt.question : prompt.also.question]}</span>
            {i === 0 && !saved && <span className="text-sm font-normal text-text-muted">{lists.length > 0 && t(lists.length > 1 ? "tapEach" : "tapAnswer")} {t("noWrong")}</span>}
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
      <FieldShell id={id} label={texts[ask]} helper={saved ? undefined : t("writeHelp")} error={error === "text" ? t("writeLine") : undefined}>
        <textarea
          id={id}
          name="answer"
          rows={2}
          maxLength={PROMPT_TEXT_MAX}
          value={text}
          onChange={(e) => { setText(e.target.value); setError(null); }}
          readOnly={Boolean(saved)}
          aria-required={needsText(prompt, option) || undefined}
          aria-invalid={error === "text" || undefined}
          aria-describedby={error === "text" ? `${id}-error` : saved ? undefined : `${id}-helper`}
          className={cn(inputClasses, "min-h-20 scroll-mb-44 resize-none py-3")}
        />
      </FieldShell>
      <NextBar>
        <Button type="submit" variant="primary" size="lg" className="w-full">
          {t("next")}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Button>
      </NextBar>
    </form>
  );
}
