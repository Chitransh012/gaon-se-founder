"use client";

import { KeyRound } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { StudentAvatar } from "@/components/student/pictures";
import type { ChapterStatus, StudentChapter } from "@/lib/backend/rooms";
import { cn } from "@/lib/cn";
import { ChapterChip, type ChapterState } from "./badge";
import { Button } from "./button";

export interface StudentRow {
  id: string;
  nickname: string;
  avatar: string | null;
  /** Chapters 1 to 5, in order. */
  chapters: StudentChapter[];
  points: number;
  lastActiveAt: string;
}

/** "Active now", "5 minutes ago"... `now` is the server's clock, not the phone's. */
export function useLastActive(now: string) {
  const t = useTranslations("ui");
  const format = useFormatter();
  return (time: string) =>
    Date.parse(now) - Date.parse(time) < 2 * 60_000 ? t("activeNow") : format.relativeTime(new Date(time), new Date(now));
}

const chipState: Record<ChapterStatus, ChapterState> = { done: "done", started: "progress", open: "open", locked: "locked" };

function Chapters({ chapters }: { chapters: StudentChapter[] }) {
  return (
    <span className="flex gap-1 max-md:justify-between">
      {chapters.map((c, i) => (
        <ChapterChip key={i} chapter={i + 1} state={chipState[c.status]} progress={c.percent} />
      ))}
    </span>
  );
}

/**
 * The class list. md and up: a real table. Phones: the same data as a stacked card list, so
 * there is never sideways scrolling. The whole row can be tapped; the buttons are for keyboards.
 */
export function StudentTable({
  students,
  now,
  onOpen,
  onReset,
  disabled,
}: {
  students: StudentRow[];
  now: string;
  onOpen?: (id: string) => void;
  onReset?: (id: string) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("ui");
  const tr = useTranslations("room");
  const format = useFormatter();
  const lastActive = useLastActive(now);
  const actions = (s: StudentRow, className: string) => (
    <>
      <Button
        aria-label={tr("viewAnswersOf", { name: s.nickname })}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onOpen?.(s.id);
        }}
        className={className}
      >
        {tr("viewAnswers")}
      </Button>
      {onReset && <Button
        variant="ghost"
        aria-label={tr("resetPinOf", { name: s.nickname })}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onReset(s.id);
        }}
        className={className}
      >
        <KeyRound className="size-4 shrink-0 md:hidden" aria-hidden="true" />
        {tr("resetPin")}
      </Button>}
    </>
  );
  return (
    <>
      {/* Phones: one card per student */}
      <ul className="divide-y divide-border md:hidden">
        {students.map((s) => (
          <li key={s.id} onClick={() => onOpen?.(s.id)} className="flex cursor-pointer flex-col gap-3 p-4 active:bg-surface-2">
            <div className="flex items-center gap-3">
              <StudentAvatar avatar={s.avatar} name={s.nickname} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold wrap-anywhere">{s.nickname}</p>
                <p className="text-sm text-text-muted">{lastActive(s.lastActiveAt)}</p>
              </div>
              <p className="shrink-0 text-right leading-tight">
                <span className="block font-bold text-amber tabular-nums">{format.number(s.points)}</span>
                <span className="text-xs text-text-muted">{tr("points")}</span>
              </p>
            </div>
            <Chapters chapters={s.chapters} />
            <div className={cn("grid gap-2", onReset && "grid-cols-2")}>{actions(s, "px-2! text-sm!")}</div>
          </li>
        ))}
      </ul>

      {/* Tablet and up: table */}
      <table className="hidden w-full text-left text-sm md:table">
        <thead className="bg-surface-2 text-text-muted">
          <tr>
            <th scope="col" className="py-3 pr-2 pl-4 font-semibold">{t("student")}</th>
            <th scope="col" className="px-2 py-3 font-semibold">{t("chapters")}</th>
            <th scope="col" className="px-2 py-3 text-right font-semibold">{tr("points")}</th>
            <th scope="col" className="px-2 py-3 font-semibold">{t("lastActive")}</th>
            <th scope="col" className="py-3 pr-4 pl-2 font-semibold">{t("actions")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {students.map((s) => (
            <tr key={s.id} onClick={() => onOpen?.(s.id)} className="cursor-pointer hover:bg-surface-2/60">
              <th scope="row" className="py-3 pr-2 pl-4 text-base font-semibold">
                <span className="flex min-w-34 items-center gap-2.5 wrap-anywhere">
                  <StudentAvatar avatar={s.avatar} name={s.nickname} />
                  {s.nickname}
                </span>
              </th>
              <td className="px-2 py-3"><Chapters chapters={s.chapters} /></td>
              <td className="px-2 py-3 text-right font-semibold text-amber tabular-nums">{format.number(s.points)}</td>
              <td className="px-2 py-3 text-text-muted">{lastActive(s.lastActiveAt)}</td>
              <td className="w-px py-3 pr-4 pl-2">
                {/* Narrow on purpose: two words on two lines, so both buttons fit beside each other. */}
                <span className="flex gap-1">{actions(s, "w-min px-2.5! text-sm! leading-tight")}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
