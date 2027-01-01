"use client";

import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import { BusinessBox } from "@/components/art/business-box";
import { Coin } from "@/components/art/coin";
import { art } from "@/components/art/palette";
import { cn } from "@/lib/cn";
import type { MoneyRow, Notebook, ShopNumbers } from "@/lib/story/format";
import { useCount } from "./use-count";

const RUPEE_STEP_MS = 45;
const PEOPLE_STEP_MS = 130;
const WEEK_MS = 450;
/** One drawn coin stands for about this many rupees. */
const COIN_IS = 50;

// `**:leading-tight`: Hindi lines are taller everywhere else, but here they must fit the small picture.
const board = "absolute top-2 right-[1.5%] w-[56%] rounded-md border-4 px-2 py-1 text-xs font-semibold **:leading-tight text-text shadow-card sm:top-4 sm:w-1/2 sm:px-4 sm:py-3 sm:text-base";
const boardColours = { background: art.ink, borderColor: art.amberShade };
const sum = (rows: MoneyRow[]) => rows.reduce((total, row) => total + row.amount, 0);

/** An amount that counts up or down, with a row of coins that grows and shrinks with it. */
function Rupees({ amount, className }: { amount: number; className?: string }) {
  const n = useCount(amount, RUPEE_STEP_MS, true);
  const coins = n > 0 ? Math.max(1, Math.round(n / COIN_IS)) : 0;
  return (
    <div>
      <p className={cn("text-lg leading-tight font-bold tabular-nums sm:text-2xl", className)}>₹{n}</p>
      <div className="flex h-4 items-center pl-1.5 sm:h-6 sm:pl-2">
        {Array.from({ length: coins }, (_, i) => (
          <Coin key={i} className="-ml-1.5 size-3.5 shrink-0 transition-[opacity,transform] duration-200 ease-out starting:-translate-y-2 starting:opacity-0 sm:-ml-2 sm:size-5" />
        ))}
      </div>
    </div>
  );
}

function Column({ title, rows, texts, tone, shown = true }: { title: string; rows: MoneyRow[]; texts: Record<string, string>; tone: string; shown?: boolean }) {
  return (
    // Keeps its place while it is hidden, so the board doesn't jump.
    <div className={cn("flex min-w-0 flex-col transition-opacity duration-200", !shown && "opacity-0")}>
      <p className={cn("font-bold", tone)}>{title}</p>
      <ul className="flex-1">
        {rows.map((row) => (
          <li key={row.label} className="flex justify-between gap-1">
            <span>{texts[row.label]}</span>
            {/* A single row is the total below. */}
            {rows.length > 1 && <span className="tabular-nums">₹{row.amount}</span>}
          </li>
        ))}
      </ul>
      <Rupees amount={shown ? sum(rows) : 0} className={tone} />
    </div>
  );
}

/** Money in, money out and, in the choice, the profit: "?" until the student finds it. */
export function MoneyBoard({ notebook, texts, bubble, solved }: { notebook: Extract<Notebook, { type: "money" }>; texts: Record<string, string>; bubble: number; solved: boolean }) {
  const t = useTranslations("player");
  return (
    <div className={board} style={boardColours}>
      <div className="grid grid-cols-2 gap-x-3 sm:gap-x-6">
        <Column title={t("moneyIn")} rows={notebook.in} texts={texts} tone="text-success" />
        <Column title={t("moneyOut")} rows={notebook.out} texts={texts} tone="text-coral-soft" shown={bubble >= (notebook.outFrom ?? 0)} />
      </div>
      {notebook.profit && (
        <div className="flex items-start gap-2 border-t border-border-strong pt-0.5 sm:pt-2">
          <p className="pt-1 font-bold text-amber">{t("profit")}</p>
          {solved ? <Rupees amount={sum(notebook.in) - sum(notebook.out)} className="text-amber" /> : <p className="h-[2.4rem] text-lg leading-tight font-bold text-amber sm:h-14 sm:text-2xl">?</p>}
        </div>
      )}
    </div>
  );
}

/** Customers and profit in a week. They walk to new numbers when the student picks an option. */
export function ShopBoard({ customers, profit }: ShopNumbers) {
  const t = useTranslations("player");
  const people = useCount(customers, PEOPLE_STEP_MS);
  return (
    <div className={cn(board, "grid grid-cols-2 gap-x-3 sm:gap-x-6")} style={boardColours}>
      <div>
        <p className="font-bold text-teal">{t("customers")}</p>
        <p className="text-lg leading-tight font-bold text-teal tabular-nums sm:text-2xl">{people}</p>
        {/* Room for two rows, so the board keeps its size. */}
        <div className="grid h-7 w-fit grid-cols-6 content-start sm:h-10">
          {Array.from({ length: people }, (_, i) => <User key={i} strokeWidth={3} className="size-3.5 text-teal sm:size-5" />)}
        </div>
      </div>
      <div>
        <p className="font-bold text-amber">{t("profit")}</p>
        <Rupees amount={profit} className="text-amber" />
      </div>
    </div>
  );
}

/** The business box. It fills week by week when the student decides to save, and empties when a pick costs Jay his savings. */
export function SavingsBox({ level, start, label }: { level: number; start?: number; label: string }) {
  const t = useTranslations("player");
  const week = useCount(level, WEEK_MS, false, start);
  return (
    <div className="absolute top-2 right-[10%] flex w-36 flex-col items-center sm:top-6 sm:w-64">
      <BusinessBox full={week} className="block h-auto w-28 sm:w-56" />
      <p className="rounded-md px-2 text-center text-xs font-bold whitespace-nowrap text-ink sm:text-lg" style={{ background: art.amber }}>
        {week > 0 && start === undefined ? t("week", { n: week }) : label}
      </p>
    </div>
  );
}
