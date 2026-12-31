"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { DreamShop } from "@/components/art/dream-shop";
import { art } from "@/components/art/palette";
import { cn } from "@/lib/cn";
import type { Notebook } from "@/lib/story/format";

/**
 * Laid over the picture: Jay's notebook (ticks for people asked, a counter that ticks up, a note),
 * his slate, or the big shop he dreams of. `middle`: between two people, so it hides no face.
 */
export function NotebookPage({ notebook, texts, middle = false }: { notebook: Notebook; texts: Record<string, string>; middle?: boolean }) {
  const page = "absolute top-3 rounded-lg border-l-4 border-coral bg-text px-3 py-2 text-ink shadow-card";
  if (notebook.type === "counter") return <Counter {...notebook} className={cn(page, middle ? "left-1/2 w-28 -translate-x-1/2 sm:w-40" : "right-3 w-36 rotate-2 sm:w-48")} text={texts[notebook.label]} />;
  if (notebook.type === "sign") {
    const pop = "transition-[opacity,scale] duration-200 ease-out starting:scale-75 starting:opacity-0";
    const text = texts[notebook.text];
    if (notebook.look === "dream") {
      return (
        <div className={cn("absolute top-2 right-[3%] w-[52%] origin-bottom-left sm:w-[40%]", pop)}>
          <DreamShop className="block h-auto w-full" />
          <p className="absolute bottom-[17%] left-[55%] -translate-x-1/2 -rotate-3 rounded-md px-2 text-sm font-bold whitespace-nowrap text-ink sm:text-lg" style={{ background: art.amber }}>{text}</p>
        </div>
      );
    }
    const slate = notebook.look === "slate";
    return (
      <p
        className={cn(slate ? "absolute top-2 rounded-md border-4 px-2 py-1 text-text shadow-card" : page, middle ? "left-1/2 -translate-x-1/2" : "right-[12%]", "w-28 -rotate-2 text-center text-sm leading-snug font-bold sm:w-40 sm:text-lg", pop)}
        style={slate ? { background: art.ink, borderColor: art.amberShade } : undefined}
      >
        {text}
      </p>
    );
  }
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

function Counter({ to, of, text, className }: { to: number; of?: number; text: string; className: string }) {
  const [n, setN] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? to : 0));
  useEffect(() => {
    if (n >= to) return;
    const timer = setTimeout(() => setN(n + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [n, to]);
  return (
    <div className={className}>
      <p className="text-2xl leading-tight font-bold tabular-nums">{of ? `${n} / ${of}` : n}</p>
      <div className="my-1 grid w-fit grid-cols-5 gap-1">
        {Array.from({ length: of ?? to }, (_, i) => (
          <span key={i} className={cn("size-3 rounded-full transition-colors duration-150", i < n ? "bg-coral" : "bg-ink/20")} />
        ))}
      </div>
      <p className="text-xs leading-snug font-semibold">{text}</p>
    </div>
  );
}
