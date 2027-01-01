"use client";

import { Check } from "lucide-react";
import { DreamShop } from "@/components/art/dream-shop";
import { art } from "@/components/art/palette";
import { RepairKit } from "@/components/art/repair-kit";
import { cn } from "@/lib/cn";
import type { Notebook, Option } from "@/lib/story/format";
import { MoneyBoard, SavingsBox, ShopBoard } from "./money-board";
import { useCount } from "./use-count";

/**
 * Laid over the picture: Jay's notebook (ticks for people asked, a counter that ticks up, a note),
 * his slate, the big shop he dreams of, the money board, his business box, his repair kit,
 * a shop's banner or a message on his phone.
 * `middle`: between two people, so it hides no face. `solved`: the best option was picked.
 * `picked`: this option's outcome is shown; it can change the shop's counters or the business box.
 */
export function NotebookPage({ notebook, texts, bubble, middle = false, solved = false, picked }: {
  notebook: Notebook;
  texts: Record<string, string>;
  bubble: number;
  middle?: boolean;
  solved?: boolean;
  picked?: Option;
}) {
  if (notebook.type === "money") return <MoneyBoard notebook={notebook} texts={texts} bubble={bubble} solved={solved} />;
  if (notebook.type === "shop") return <ShopBoard {...(picked?.result ?? notebook)} />;
  if (notebook.type === "box") return <SavingsBox level={picked?.box ?? (solved ? notebook.weeks : notebook.start ?? 0)} start={notebook.start} label={texts[notebook.label]} />;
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
    if (notebook.look === "kit") {
      return (
        <div className={cn("absolute top-3 flex w-24 flex-col items-center sm:w-48", middle ? "left-1/2 -translate-x-1/2" : "right-[12%]", pop)}>
          <RepairKit className="block h-auto w-full" />
          <p className="-mt-1 rounded-md px-2 text-xs font-bold whitespace-nowrap text-ink sm:text-lg" style={{ background: art.amber }}>{text}</p>
        </div>
      );
    }
    if (notebook.look === "banner") {
      return (
        // Cloth on two strings, above everyone's head.
        <div className={cn("absolute inset-x-[12%] top-0 flex flex-col items-center", pop)}>
          <div className="flex h-2 w-4/5 justify-between sm:h-5"><span className="w-0.5 bg-ink/60" /><span className="w-0.5 bg-ink/60" /></div>
          <p className="w-full border-y-4 px-2 py-0.5 text-center text-base font-bold text-ink shadow-card sm:py-2 sm:text-2xl" style={{ background: art.amber, borderColor: art.coral }}>{text}</p>
        </div>
      );
    }
    if (notebook.look === "phone") {
      return (
        <div className={cn("absolute top-3 right-[14%] w-28 rounded-xl border-4 px-1.5 pt-3 pb-4 shadow-card sm:top-6 sm:w-48 sm:px-3 sm:pt-5 sm:pb-8", pop)} style={{ background: art.tealDeep, borderColor: art.ink }}>
          <p className="rounded-lg rounded-tl-none bg-text px-2 py-1.5 text-sm leading-snug font-bold text-ink sm:text-lg">{text}</p>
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
/** Slower when it starts from a number the student should see first. */
const CHANGE_MS = 300;

function Counter({ start, to, of, text, className }: { start?: number; to: number; of?: number; text: string; className: string }) {
  const n = useCount(to, start === undefined ? STEP_MS : CHANGE_MS, false, start);
  const dots = of ?? Math.max(to, start ?? 0);
  return (
    <div className={className}>
      <p className="text-2xl leading-tight font-bold tabular-nums">{of ? `${n} / ${of}` : n}</p>
      <div className={cn("my-1 grid w-fit gap-1", dots > 10 ? "grid-cols-6" : "grid-cols-5")}>
        {Array.from({ length: dots }, (_, i) => (
          <span key={i} className={cn("size-3 rounded-full transition-colors duration-150", i < n ? "bg-coral" : "bg-ink/20")} />
        ))}
      </div>
      <p className="text-xs leading-snug font-semibold">{text}</p>
    </div>
  );
}
