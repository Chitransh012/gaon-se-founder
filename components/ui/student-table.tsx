import { ChevronRight } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { StudentAvatar } from "@/components/student/pictures";
import { CHAPTER_COUNT } from "@/lib/chapters";
import { Button } from "./button";
import { ProgressBar } from "./progress";

export interface StudentRow {
  id: string;
  nickname: string;
  avatar: string | null;
  /** Chapters finished, 0 to 5. */
  completed: number;
  lastActiveAt: string;
}

/** "Active now", "5 minutes ago"... `now` is the server's clock, not the phone's. */
export function useLastActive(now: string) {
  const t = useTranslations("ui");
  const format = useFormatter();
  return (time: string) =>
    Date.parse(now) - Date.parse(time) < 2 * 60_000 ? t("activeNow") : format.relativeTime(new Date(time), new Date(now));
}

function Progress({ completed }: { completed: number }) {
  const t = useTranslations("ui");
  return <ProgressBar value={(completed / CHAPTER_COUNT) * 100} label={t("chaptersDone", { done: completed, total: CHAPTER_COUNT })} showValue={false} />;
}

/**
 * The class list. md and up: a real table. Phones: the same data as a stacked card list, so
 * there is never sideways scrolling. The whole row can be tapped; the button is for keyboards.
 */
export function StudentTable({ students, now, onOpen }: { students: StudentRow[]; now: string; onOpen?: (id: string) => void }) {
  const t = useTranslations("ui");
  const lastActive = useLastActive(now);
  const open = (s: StudentRow, className?: string) => (
    <Button aria-label={t("viewStudent", { name: s.nickname })} className={className}>
      {t("view")}
      <ChevronRight className="size-5" aria-hidden="true" />
    </Button>
  );
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      {/* Phones: card list */}
      <ul className="divide-y divide-border md:hidden">
        {students.map((s) => (
          <li key={s.id} onClick={() => onOpen?.(s.id)} className="flex cursor-pointer flex-col gap-3 p-4 active:bg-surface-2">
            <div className="flex items-center gap-3">
              <StudentAvatar avatar={s.avatar} name={s.nickname} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold wrap-anywhere">{s.nickname}</p>
                <p className="text-sm text-text-muted">{lastActive(s.lastActiveAt)}</p>
              </div>
              {open(s)}
            </div>
            <Progress completed={s.completed} />
          </li>
        ))}
      </ul>

      {/* Tablet and up: table */}
      <table className="hidden w-full text-left md:table">
        <thead className="bg-surface-2 text-sm text-text-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">{t("student")}</th>
            <th scope="col" className="w-2/5 px-4 py-3 font-semibold">{t("chapters")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{t("lastActive")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">
              <span className="sr-only">{t("actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {students.map((s) => (
            <tr key={s.id} onClick={() => onOpen?.(s.id)} className="cursor-pointer hover:bg-surface-2/60">
              <th scope="row" className="px-4 py-3 font-semibold">
                <span className="flex items-center gap-3 wrap-anywhere">
                  <StudentAvatar avatar={s.avatar} name={s.nickname} />
                  {s.nickname}
                </span>
              </th>
              <td className="px-4 py-3"><Progress completed={s.completed} /></td>
              <td className="px-4 py-3 text-text-muted">{lastActive(s.lastActiveAt)}</td>
              <td className="px-4 py-3 text-right">{open(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
