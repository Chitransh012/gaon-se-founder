"use client";

import { Check, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { PIN_LENGTH, PIN_PICTURES } from "@/lib/students/rules";
import { PIN_ART } from "./pictures";

/**
 * 9 pictures to tap, 4 boxes that fill up. `value` is digits: picture 1 is "1".
 * `reveal` shows the chosen pictures (while making a PIN, to help remember them); otherwise
 * only a tick shows, so someone looking over a shoulder doesn't see them.
 */
export function PinPad({ value, onChange, reveal, disabled }: { value: string; onChange: (pin: string) => void; reveal: boolean; disabled?: boolean }) {
  const t = useTranslations("join");
  const full = value.length === PIN_LENGTH;
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold">{t("pin")}</legend>
      <div className="flex items-center gap-2">
        {Array.from({ length: PIN_LENGTH }, (_, i) => {
          const picture = PIN_PICTURES[Number(value[i]) - 1];
          const art = picture && PIN_ART[picture];
          return (
            <span
              key={i}
              aria-hidden="true"
              className={cn("flex size-tap items-center justify-center rounded-control border bg-input", art ? "border-teal" : "border-border-strong")}
            >
              {art && (reveal ? <art.Icon className={cn("size-7", art.tone)} /> : <Check className="size-6 text-teal" />)}
            </span>
          );
        })}
        <IconButton label={t("undo")} onClick={() => onChange(value.slice(0, -1))} disabled={!value} className="ml-auto disabled:opacity-45">
          <Undo2 className="size-6" aria-hidden="true" />
        </IconButton>
      </div>
      <p role="status" className="sr-only">{t("chosen", { n: value.length })}</p>
      <div className="grid grid-cols-3 gap-2">
        {PIN_PICTURES.map((picture, i) => {
          const { Icon, tone } = PIN_ART[picture];
          return (
            <button
              key={picture}
              type="button"
              disabled={full}
              onClick={() => onChange(value + (i + 1))}
              className={
                "flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-control border border-border-strong bg-surface-2 " +
                "text-sm font-semibold transition-transform duration-150 ease-out hover:bg-surface-3 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              }
            >
              <Icon className={cn("size-8", tone)} aria-hidden="true" />
              {t(`pictures.${picture}`)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
