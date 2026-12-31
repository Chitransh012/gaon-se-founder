"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldShell, inputClasses } from "./field";

/** Password input with a 48px Show/Hide toggle. Paste and password managers work. */
export function PasswordField({
  label,
  helper,
  error,
  trailingLabel,
  id: givenId,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  trailingLabel?: ReactNode;
}) {
  const t = useTranslations("ui");
  const autoId = useId();
  const id = givenId ?? autoId;
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${id}-error` : helper ? `${id}-helper` : undefined;
  return (
    <FieldShell
      id={id}
      label={label}
      helper={helper}
      error={error}
      required={props.required}
      trailingLabel={trailingLabel}
    >
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-subtle">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputClasses, "pr-28 pl-11")}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex min-w-tap cursor-pointer items-center gap-1.5 rounded-r-control px-3 text-sm text-text-muted hover:text-text"
        >
          {visible ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
          {visible ? t("hide") : t("show")}
        </button>
      </div>
    </FieldShell>
  );
}
