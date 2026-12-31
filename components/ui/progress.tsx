import type { ReactNode } from "react";

/** 8px progress bar with the brand gradient; announced to screen readers. */
export function ProgressBar({
  value,
  label,
  showValue = true,
}: {
  /** 0-100 */
  value: number;
  label: ReactNode;
  showValue?: boolean;
}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-text-muted">{label}</span>
        {showValue && <span className="font-semibold tabular-nums text-teal">{v}%</span>}
      </div>
      <div
        role="progressbar"
        aria-label={typeof label === "string" ? label : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        className="h-2 overflow-hidden rounded-full bg-surface-3"
      >
        <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
