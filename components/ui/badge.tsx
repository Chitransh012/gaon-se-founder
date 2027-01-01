import { Check, Circle, CircleDot, Lock, Pause, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "ai" | "neutral";

const tones: Record<BadgeTone, string> = {
  success: "bg-success-tint text-success border-success/30",
  warning: "bg-warning-tint text-warning border-warning/30",
  danger: "bg-danger-tint text-danger border-danger-solid/30",
  info: "bg-info-tint text-info border-teal/30",
  ai: "bg-ai-tint text-ai border-violet/30",
  neutral: "bg-surface-2 text-text-muted border-border",
};

const defaultIcons: Record<BadgeTone, ReactNode> = {
  success: <Check className="size-4" aria-hidden="true" />,
  warning: <Pause className="size-4" aria-hidden="true" />,
  danger: <CircleDot className="size-4" aria-hidden="true" />,
  info: <CircleDot className="size-4" aria-hidden="true" />,
  ai: <Sparkles className="size-4" aria-hidden="true" />,
  neutral: <Lock className="size-4" aria-hidden="true" />,
};

/** Status pill: always colour + icon + text, never colour alone. */
export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: BadgeTone;
  icon?: ReactNode | false;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold",
        tones[tone],
        className,
      )}
    >
      {icon === false ? null : (icon ?? defaultIcons[tone])}
      {children}
    </span>
  );
}

export type ChapterState = "done" | "progress" | "current" | "open" | "locked";

const chipStates: Record<ChapterState, string> = {
  done: "border-success/40 bg-success-tint text-success",
  progress: "border-border-strong bg-surface-2 text-text",
  current: "border-teal bg-info-tint text-info shadow-glow-teal",
  open: "border-dashed border-border-strong bg-surface text-text-muted",
  locked: "border-border bg-surface text-text-subtle",
};

/** "Ch 1" chip with its state; the state is in the accessible name too. */
export function ChapterChip({
  chapter,
  state,
  progress = 0,
}: {
  chapter: number;
  state: ChapterState;
  /** 0-100, shown as a mini bar when state is "progress" */
  progress?: number;
}) {
  const t = useTranslations("ui");
  return (
    <span
      role="img"
      aria-label={t("chapterLabel", { n: chapter, state: t(`chapterState.${state}`) })}
      className={cn(
        "inline-flex h-tap min-w-11 flex-col items-center justify-center gap-0.5 rounded-control border px-1 text-sm font-semibold",
        chipStates[state],
      )}
    >
      <span aria-hidden="true">{t("chapterShort", { n: chapter })}</span>
      {state === "done" && <Check className="size-4" aria-hidden="true" />}
      {state === "locked" && <Lock className="size-3.5" aria-hidden="true" />}
      {state === "progress" && (
        <span className="h-1.5 w-8 overflow-hidden rounded-full bg-border" aria-hidden="true">
          <span className="block h-full rounded-full bg-coral" style={{ width: `${progress}%` }} />
        </span>
      )}
      {state === "open" && <Circle className="size-3.5" aria-hidden="true" />}
      {state === "current" && <CircleDot className="size-3.5" aria-hidden="true" />}
    </span>
  );
}
