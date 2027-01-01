import { CircleAlert } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClasses =
  "h-tap w-full rounded-control border border-border-strong bg-input px-4 text-base text-text " +
  "placeholder:text-text-subtle transition-colors duration-150 " +
  "focus:border-teal focus:outline-none focus-visible:outline-2 focus-visible:outline-teal " +
  "disabled:cursor-not-allowed disabled:opacity-45 " +
  "aria-[invalid=true]:border-danger-solid";

/** A tappable answer: a label around a hidden radio button. */
export const pickClasses =
  "flex min-h-tap cursor-pointer items-center rounded-control border border-border-strong bg-surface-2 px-4 py-2 font-semibold " +
  "has-checked:border-teal has-checked:bg-info-tint has-checked:text-info has-checked:shadow-glow-teal " +
  "has-disabled:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal";

/** Label above, helper or error below; the error is linked with aria-describedby. */
export function FieldShell({
  id,
  label,
  helper,
  error,
  required,
  trailingLabel,
  children,
}: {
  id: string;
  label: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  trailingLabel?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="text-sm font-semibold text-text">
          {label}
          {required && (
            <span className="ml-1 text-coral-soft" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {trailingLabel}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helper ? (
        <p id={`${id}-helper`} className="text-sm text-text-subtle">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  helper,
  error,
  icon,
  trailingLabel,
  className,
  id: givenId,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  icon?: ReactNode;
  trailingLabel?: ReactNode;
}) {
  const autoId = useId();
  const id = givenId ?? autoId;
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
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-text-subtle">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(inputClasses, icon ? "pl-11" : null, className)}
          {...props}
        />
      </div>
    </FieldShell>
  );
}

/** 24px box inside a 48px tap row; the whole label is clickable. */
export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className={cn("flex min-h-tap cursor-pointer items-center gap-3 text-base", className)}>
      <input
        type="checkbox"
        className="size-6 shrink-0 cursor-pointer rounded-md accent-teal"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
