"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { Notebook } from "@/lib/story/format";

/** Jay's notebook, laid over the picture: ticks for people asked, or a counter that ticks up. */
export function NotebookPage({ notebook, texts }: { notebook: Notebook; texts: Record<string, string> }) {
  const page = "absolute top-3 rounded-lg border-l-4 border-coral bg-text px-3 py-2 text-ink shadow-card";
  if (notebook.type === "counter") return <Counter {...notebook} className={cn(page, "right-3 w-36 rotate-2 sm:w-48")} text={texts[notebook.label]} />;
  return (
    <div className={cn(page, "left-1/2 flex -translate-x-1/2 -rotate-2 gap-2")}>
      {Array.from({ length: notebook.total }, (_, i) => (
        <span key={i} className="flex size-6 items-center justify-center rounded-md border-2 border-ink/40">
          {i < notebook.done && (
            <Check
              strokeWidth={4}
              // The newest tick pops in a moment after the person starts talking.
              className={cn("size-5 text-emerald-700", i === notebook.done - 1 && "transition-transform delay-700 duration-300 ease-out starting:scale-0")}
            />
          )}
        </span>
      ))}
    </div>
  );
}

const STEP_MS = 180;

function Counter({ to, of, text, className }: { to: number; of: number; text: string; className: string }) {
  const [n, setN] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? to : 0));
  useEffect(() => {
    if (n >= to) return;
    const timer = setTimeout(() => setN(n + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [n, to]);
  return (
    <div className={className}>
      <p className="text-2xl leading-tight font-bold tabular-nums">{n} / {of}</p>
      <div className="my-1 grid w-fit grid-cols-5 gap-1">
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={cn("size-3 rounded-full transition-colors duration-150", i < n ? "bg-coral" : "bg-ink/20")} />
        ))}
      </div>
      <p className="text-xs leading-snug font-semibold">{text}</p>
    </div>
  );
}
