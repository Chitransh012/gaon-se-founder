import { Bi } from "./bi";
import { ChapterChip, type ChapterState } from "./badge";
import { Button } from "./button";
import { Avatar } from "./app-header";

export interface StudentRow {
  name: string;
  chapters: { state: ChapterState; progress?: number }[];
  points: number;
  lastActive: string;
}

function Chips({ student }: { student: StudentRow }) {
  return (
    <div className="flex flex-wrap gap-2">
      {student.chapters.map((c, i) => (
        <ChapterChip key={i} chapter={i + 1} state={c.state} progress={c.progress} />
      ))}
    </div>
  );
}

/**
 * Student progress. md and up: a real table. Phones: the same data as a
 * stacked card list, so there is never horizontal scrolling.
 */
export function StudentTable({ students, total }: { students: StudentRow[]; total: number }) {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      {/* Phones: card list */}
      <ul className="divide-y divide-border md:hidden">
        {students.map((s) => (
          <li key={s.name} className="flex flex-col gap-3 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={s.name} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.name}</p>
                <p className="text-sm text-text-subtle">{s.lastActive}</p>
              </div>
              <p className="font-semibold tabular-nums text-amber">★ {s.points}</p>
            </div>
            <Chips student={s} />
            <Button className="w-full">View Answers</Button>
          </li>
        ))}
      </ul>

      {/* Tablet and up: table */}
      <table className="hidden w-full text-left md:table">
        <thead className="bg-surface-2 text-sm text-text-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              <Bi en="Student" hi="छात्र" />
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Chapters 1–5
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Founder Points
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Last Active
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {students.map((s) => (
            <tr key={s.name} className="hover:bg-surface-2/60">
              <th scope="row" className="px-4 py-3 font-semibold">
                <span className="flex items-center gap-3">
                  <Avatar name={s.name} />
                  {s.name}
                </span>
              </th>
              <td className="px-4 py-3">
                <Chips student={s} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{s.points} pts</td>
              <td className="px-4 py-3 text-text-muted">{s.lastActive}</td>
              <td className="px-4 py-3">
                <Button>View Answers</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-text-subtle">
        <span>
          Showing {students.length} of {total} students
        </span>
        <nav aria-label="Pages" className="flex gap-2">
          <Button aria-current="page" className="min-w-tap border-teal text-teal">
            1
          </Button>
          <Button className="min-w-tap">2</Button>
        </nav>
      </div>
    </div>
  );
}
