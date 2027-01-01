import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";

/** Says what is missing and what to do next, with one action. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col items-center gap-3 px-6 py-10 text-center", className)}>
      <span className="flex size-14 items-center justify-center rounded-full bg-info-tint text-info">
        {icon}
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-text-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}
