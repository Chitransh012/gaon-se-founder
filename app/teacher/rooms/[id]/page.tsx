import {
  ArrowLeft,
  FileText,
  LayoutGrid,
  Lightbulb,
  Pause,
  RefreshCw,
  RotateCcw,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PlaceholderNote } from "@/components/auth-card";
import { RoomCode } from "@/components/ui/app-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, StatCard } from "@/components/ui/card";
import { Tabs } from "@/components/ui/navigation";
import { ProgressBar } from "@/components/ui/progress";
import { StudentTable, type StudentRow } from "@/components/ui/student-table";
import { requireTeacher } from "@/lib/backend/teacher";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function RoomDashboardPage({ params }: PageProps<"/teacher/rooms/[id]">) {
  const { id } = await params;
  const { db } = await requireTeacher();
  if (!UUID.test(id)) notFound();
  // Runs as the teacher: another teacher's room simply isn't found (RLS), so it 404s.
  const { data: room, error } = await db.from("rooms").select("id, name, code, status").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the class: ${error.code} ${error.message}`);
  if (!room) notFound();

  const t = await getTranslations("room");
  const ts = await getTranslations("sample");
  const icon = "size-5";
  const base = `/teacher/rooms/${encodeURIComponent(id)}`;

  // Sample students and numbers until the student side is built (Phase 4).
  const students: StudentRow[] = [
    { id: "arjun", name: ts("students.arjun"), points: 340, lastActive: ts("lastActive.mins2"), chapters: [{ state: "done" }, { state: "done" }, { state: "done" }, { state: "progress", progress: 60 }, { state: "locked" }] },
    { id: "neha", name: ts("students.neha"), points: 480, lastActive: ts("lastActive.mins15"), chapters: [{ state: "done" }, { state: "done" }, { state: "done" }, { state: "done" }, { state: "done" }] },
    { id: "rajesh", name: ts("students.rajesh"), points: 190, lastActive: ts("lastActive.hour1"), chapters: [{ state: "done" }, { state: "done" }, { state: "progress", progress: 30 }, { state: "locked" }, { state: "locked" }] },
    { id: "pinky", name: ts("students.pinky"), points: 410, lastActive: ts("lastActive.now"), chapters: [{ state: "done" }, { state: "done" }, { state: "done" }, { state: "done" }, { state: "current" }] },
  ];
  const themes = [
    { label: ts("themes.water"), count: 9 },
    { label: ts("themes.tools"), count: 7 },
    { label: ts("themes.transport"), count: 6 },
  ];

  return (
    <>
      <ButtonLink href="/teacher/rooms" variant="ghost" className="self-start" icon={<ArrowLeft className={icon} aria-hidden="true" />}>
        {t("back")}
      </ButtonLink>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-2xl font-bold lg:text-3xl">{room.name}</h1>
        <RoomCode code={room.code} />
      </div>

      <Tabs
        label={t("tabDashboard")}
        items={[
          { label: t("tabDashboard"), href: base, active: true, icon: <LayoutGrid className={icon} aria-hidden="true" /> },
          { label: t("tabAi"), href: `${base}#ai`, icon: <Sparkles className={icon} aria-hidden="true" /> },
          { label: t("tabIdeas"), href: `${base}#ideas`, icon: <Lightbulb className={icon} aria-hidden="true" /> },
          { label: t("tabQuiz"), href: `${base}#quiz`, icon: <FileText className={icon} aria-hidden="true" /> },
          { label: t("tabSettings"), href: `${base}#settings`, icon: <Settings className={icon} aria-hidden="true" /> },
        ]}
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="warning" icon={<Pause className={icon} aria-hidden="true" />}>{t("pause")}</Button>
        <Button icon={<RotateCcw className={icon} aria-hidden="true" />}>{t("resetPin")}</Button>
        <Button icon={<RefreshCw className={icon} aria-hidden="true" />}>{t("refresh")}</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("statJoined")} value="28" unit="/ 32" change={t("statJoinedChange")} icon={<Users className="size-6" aria-hidden="true" />} />
        <StatCard label={t("statProgress")} value="3.8" unit="/ 5" change={t("statProgressChange")}>
          <ProgressBar value={76} label={t("statProgressBar")} />
        </StatCard>
        <StatCard label={t("statIdeas")} value="42" unit={t("statIdeasUnit")} change={t("statIdeasChange")} icon={<Lightbulb className="size-6" aria-hidden="true" />} />
        <StatCard label={t("statQuiz")} value="+42%" change={t("statQuizChange")} icon={<TrendingUp className="size-6" aria-hidden="true" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="progress" className="flex flex-col gap-3 lg:col-span-2">
          <h2 id="progress" className="text-xl font-semibold">{t("progressTitle")}</h2>
          <StudentTable students={students} total={28} />
        </section>
        <section id="ai" aria-labelledby="ai-h" className="flex flex-col gap-3">
          <h2 id="ai-h" className="text-xl font-semibold">{t("aiTitle")}</h2>
          <Card glow="violet" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-text-muted">{t("aiThemes")}</p>
              <Badge tone="ai">{t("aiNew")}</Badge>
            </div>
            <ol className="flex flex-col gap-2">
              {themes.map((th, i) => (
                <li key={th.label} className="flex justify-between gap-3">
                  <span>{i + 1}. {th.label}</span>
                  <span className="text-sm text-text-subtle">{t("aiStudents", { count: th.count })}</span>
                </li>
              ))}
            </ol>
          </Card>
        </section>
      </div>
      <PlaceholderNote />
    </>
  );
}
