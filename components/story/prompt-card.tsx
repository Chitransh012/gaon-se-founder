"use client";

import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClasses } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { needsText, PROMPT_TEXT_MAX, type Prompt } from "@/lib/story/format";
import { cleanText, isAnswered, type Answer } from "@/lib/story/progress";

/**
 * A question about the student's own ideas: tap an answer (if it has any to tap), and add words in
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
  const [option, setOption] = useState(saved?.option ?? "");
  const [text, setText] = useState(saved?.text ?? "");
  const [error, setError] = useState<"option" | "text" | null>(null);
  const chosen = prompt.options.find((o) => o.id === option);

  function submit(event: FormEvent) {
    event.preventDefault();
    const answer: Answer = { option, text: cleanText(text), language: locale };
    if (saved) onDone(saved);
    else if (!chosen && prompt.options.length) setError("option");
    else if (!isAnswered(prompt, answer)) setError("text");
    else onDone(answer);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <fieldset disabled={Boolean(saved)} aria-describedby={error === "option" ? `${id}-pick` : undefined} className="flex flex-col gap-3">
        <legend className="mb-3 flex flex-col gap-1">
          <span className="text-xl font-bold text-teal">{texts[prompt.title]}</span>
          <span className="text-lg font-semibold">{texts[prompt.question]}</span>
          {!saved && <span className="text-sm font-normal text-text-muted">{prompt.options.length > 0 && t("tapAnswer")} {t("noWrong")}</span>}
        </legend>
        <div className="flex flex-wrap gap-2">
          {prompt.options.map((o) => (
            <label
              key={o.id}
              className={
                "flex min-h-tap cursor-pointer items-center rounded-control border border-border-strong bg-surface-2 px-4 py-2 font-semibold " +
                "has-checked:border-teal has-checked:bg-info-tint has-checked:text-info has-checked:shadow-glow-teal " +
                "has-disabled:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
              }
            >
              <input type="radio" name={`${id}-option`} value={o.id} checked={option === o.id} onChange={() => { setOption(o.id); setError(null); }} className="sr-only" />
              {texts[o.text]}
            </label>
          ))}
        </div>
        {error === "option" && <p id={`${id}-pick`} role="alert" className="text-sm text-danger">{t("pickFirst")}</p>}
      </fieldset>
      <FieldShell id={id} label={texts[chosen?.ask ?? prompt.ask]} helper={saved ? undefined : t("writeHelp")} error={error === "text" ? t("writeLine") : undefined}>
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
          className={cn(inputClasses, "min-h-20 resize-none py-3")}
        />
      </FieldShell>
      <Button type="submit" variant="primary" size="lg" className="w-full">
        {t("next")}
        <ArrowRight className="size-5" aria-hidden="true" />
      </Button>
    </form>
  );
}
