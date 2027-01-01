// Reads the founder plan and the certificate's facts. `db` is always the client that runs AS the
// signed-in student, so row-level security applies, and it works in a paused room too. Students can only read their
// plan: the server saves it once (saveFounderPlan in lib/coach/records.ts).
import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import voices from "@/content/audio.json";
import type { getStudent } from "@/lib/backend/student";
import type { QuizTaken } from "@/lib/quiz/store";
import { listProgress } from "@/lib/story/store";
import { CHEER, line, type Line } from "./lines";
import { fillMissions, planRows, type FounderPlan, type MissionId, type PlanSummary } from "./plan";

type Student = NonNullable<Awaited<ReturnType<typeof getStudent>>>;

/** Stored as founder_plans.plan. */
export type StoredPlan = FounderPlan & { summary: PlanSummary };

export async function loadPlan({ db, id }: Pick<Student, "db" | "id">): Promise<{ plan: StoredPlan; missions: MissionId[] } | null> {
  const { data, error } = await db.from("founder_plans").select("plan, missions").eq("student_id", id).not("completed_at", "is", null).maybeSingle();
  if (error) throw new Error(`Could not load the founder plan: ${error.code} ${error.message}`);
  return data as { plan: StoredPlan; missions: MissionId[] } | null;
}

/** Everything the plan and mission cards show, for the page. `texts`: only the lines it needs. */
export type EndingView = Awaited<ReturnType<typeof viewEnding>>;
export async function viewEnding(student: Pick<Student, "db" | "id">) {
  const saved = await loadPlan(student);
  const rows = saved && planRows(saved.plan);
  const missions = saved && fillMissions(saved.missions, saved.plan);
  const lines: Line[] = [
    line("intro"), line("missions.intro"), line("certificate"), ...CHEER,
    ...(rows ?? []).flatMap((r) => [r.label, ...r.sentences]),
    ...(missions ?? []).flatMap((m) => [m.title, m.lead, m.then]),
  ];
  const text = (await getTranslations()) as unknown as (key: string) => string;
  const mine = new Set(lines.map((l) => l.audio));
  return {
    plan: rows && missions && { rows, missions, summary: saved.plan.summary.lines },
    texts: Object.fromEntries(lines.map((l) => [l.text, text(l.text)])),
    voices: ((voices as Record<string, string[]>)[await getLocale()] ?? []).filter((name) => mine.has(name)),
  };
}

export interface CertificateFacts {
  name: string;
  room: string;
  date: string;
  points: number;
}

/** What is written on the certificate. The date is the day of the final quiz, in India. */
export async function certificateFacts(student: Student, after: QuizTaken): Promise<CertificateFacts> {
  const points = (await listProgress(student.db, student.id)).reduce((sum, c) => sum + c.points, 0);
  const date = new Intl.DateTimeFormat(`${await getLocale()}-IN`, { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(after.takenAt));
  return { name: student.nickname, room: student.room.name, date, points };
}
