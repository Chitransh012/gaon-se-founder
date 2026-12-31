import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Glow = "none" | "teal" | "violet";

const glows: Record<Glow, string> = {
  none: "",
  teal: "shadow-glow-teal",
  violet: "shadow-glow-violet",
};

export function Card({
  glow = "none",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { glow?: Glow }) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface p-4 shadow-card md:p-6",
        glows[glow],
        className,
      )}
      {...props}
    />
  );
}

/** Small uppercase label with a coloured dot, used above headings and stats. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2 text-xs font-semibold tracking-wider text-text-muted uppercase",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-coral" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Teacher dashboard stat: label, big number, change line, optional extra. */
export function StatCard({
  label,
  value,
  unit,
  change,
  icon,
  children,
}: {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  change?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-text-muted">{label}</p>
        {icon && <span className="text-coral-soft">{icon}</span>}
      </div>
      <p className="text-3xl font-bold tabular-nums">
        {value}
        {unit && <span className="ml-1 text-lg font-semibold text-text-muted">{unit}</span>}
      </p>
      {children}
      {change && <p className="text-sm text-text-subtle">{change}</p>}
    </Card>
  );
}
