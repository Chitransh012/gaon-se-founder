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

const statTones = {
  teal: { card: "from-teal/12", icon: "from-teal/35 to-indigo/20 text-teal-soft" },
  indigo: { card: "from-indigo/15", icon: "from-indigo/40 to-violet/25 text-indigo" },
  coral: { card: "from-coral/12", icon: "from-coral/35 to-amber/20 text-coral-soft" },
  violet: { card: "from-violet/12", icon: "from-violet/35 to-magenta/20 text-violet" },
};

/** Teacher dashboard stat: label, big number, change line, icon in a gradient tile, optional extra. */
export function StatCard({
  label,
  value,
  unit,
  change,
  icon,
  tone = "teal",
  children,
}: {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  change?: ReactNode;
  icon?: ReactNode;
  tone?: keyof typeof statTones;
  children?: ReactNode;
}) {
  return (
    <Card className={cn("flex flex-col gap-2 bg-linear-to-br to-transparent to-60%", statTones[tone].card)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-text-muted">{label}</p>
        {icon && (
          <span className={cn("-mt-1 -mr-1 flex size-11 shrink-0 items-center justify-center rounded-control bg-linear-to-br", statTones[tone].icon)}>{icon}</span>
        )}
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
