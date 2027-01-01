"use client";

import { ChartColumn, FileText, KeyRound, LayoutGrid, Lightbulb, Pause, Play, RefreshCw, Settings, Sparkles, TrendingUp, UserMinus, Users, X, type LucideIcon } from "lucide-react";
import { unstable_rethrow, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { SampleBadge, SampleNote } from "@/components/demo/sample-note";
import { PIN_ART, StudentAvatar } from "@/components/student/pictures";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { RoomCode } from "@/components/ui/app-header";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card, StatCard } from "@/components/ui/card";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/navigation";
import { ProgressBar } from "@/components/ui/progress";
import { StudentTable, useLastActive } from "@/components/ui/student-table";
import type { RoomDetail, RoomStudent } from "@/lib/backend/rooms";
import { CHAPTER_COUNT, CHAPTER_KEYS } from "@/lib/chapters";
import { cn } from "@/lib/cn";
import { deleteRoomAction, removeStudentAction, resetPinAction } from "@/lib/student-actions";
import { PIN_PICTURES } from "@/lib/students/rules";
import { analyseQuiz, type QuizAnalysis, type ReviewItem } from "@/lib/quiz/analysis";
import { MIN_FINISHED } from "@/lib/report/limits";
import { markQuizAnswerAction, setClassSizeAction, setRoomPausedAction } from "@/lib/teacher-actions";
import { useHydrated } from "@/lib/use-hydrated";
import { IdeasWall } from "./ideas-wall";
import { QuizTab } from "./quiz-tab";
import { ReportPanel, useClassReport } from "./report-panel";
import { EmptyTab, RoomSettings } from "./room-tabs";
import { ChoiceCard, QuizWork } from "./student-work";
import { AnswerCard } from "@/components/story/answer-card";
import type { DescribedWork } from "@/app/teacher/rooms/[id]/students/[studentId]/answers/route";

const REFRESH_MS = 30_000;
const icon = "size-5";

const TABS = [
  ["class", LayoutGrid],
  ["report", Sparkles],
  ["ideas", Lightbulb],
  ["quiz", FileText],
  ["settings", Settings],
] as const satisfies readonly (readonly [string, LucideIcon])[];
type Tab = (typeof TABS)[number][0];

/** Keeps the room's data fresh: every 30 seconds while the page is on screen (if `auto`), and on request. */
function useRoom(initial: RoomDetail, auto: boolean) {
  const router = useRouter();
  const [room, setRoom] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const latest = useRef<AbortController | null>(null);

  // A plain fetch, not router.refresh(): without internet that would replace the page with the
  // browser's error page. Here the last numbers stay on screen.
  const refresh = useCallback(async () => {
    latest.current?.abort(); // an older answer must not overwrite a newer one
    const mine = new AbortController();
    latest.current = mine;
    const timer = setTimeout(() => mine.abort(), 20_000);
    setLoading(true);
    try {
      const answer = await fetch(`/teacher/rooms/${initial.id}/data`, { cache: "no-store", signal: mine.signal });
      if (latest.current !== mine) return;
      if (answer.redirected) return router.replace("/teacher/login"); // signed out meanwhile
      if (answer.status === 404) return router.replace("/teacher/rooms"); // deleted meanwhile
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      const fresh: RoomDetail = await answer.json();
      if (latest.current !== mine) return;
      setRoom(fresh);
      setOffline(false);
    } catch {
      if (latest.current === mine) setOffline(true);
    } finally {
      clearTimeout(timer);
      if (latest.current === mine) setLoading(false);
    }
  }, [initial.id, router]);

  // Leaving the page drops an answer that is still on its way.
  useEffect(
    () => () => {
      latest.current?.abort();
      latest.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!auto) return;
    let last = Date.now();
    // In a hidden tab or a locked phone it waits, and catches up when the teacher comes back.
    const check = () => {
      if (document.hidden || Date.now() - last < REFRESH_MS - 500) return;
      last = Date.now();
      void refresh();
    };
    const timer = setInterval(check, REFRESH_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [auto, refresh]);

  return { room, loading, offline, refresh };
}

type Confirm = { kind: "remove" | "reset"; student: RoomStudent } | { kind: "delete" };
type Job = "status" | "size" | "mark" | "reset" | "remove" | "delete";

/**
 * A locked room (the sample class) has no buttons that change it; the database refuses them too.
 * `readOnly`: on /demo, for visitors without an account. Also no new report and no marking.
 */
export function RoomDashboard({ initial, readOnly = false }: { initial: RoomDetail; readOnly?: boolean }) {
  const t = useTranslations("room");
  const tr = useTranslations("rooms");
  const te = useTranslations("authErrors");
  const format = useFormatter();
  const hydrated = useHydrated();
  const tn = useTranslations("nav");
  const { locked } = initial;
  const [auto, setAuto] = useState(!locked);
  const { room, loading, offline, refresh } = useRoom(initial, auto);

  // The open tab is in the address (?tab=ideas), so Back, reload and a shared link all work.
  const pathname = usePathname();
  const asked = useSearchParams().get("tab");
  const tab: Tab = TABS.find(([id]) => id === asked)?.[0] ?? "class";
  const openTab = (id: Tab) => {
    if (id !== tab) window.history.pushState(null, "", id === "class" ? pathname : `${pathname}?tab=${id}`);
  };

  const [openId, setOpenId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false); // choosing whose PIN to reset
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [newPin, setNewPin] = useState<{ name: string; pin: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [job, setJob] = useState<Job | null>(null);
  const busy = (j: Job) => pending && job === j;

  const student = room.students.find((s) => s.id === openId); // gone from the room: the panel closes
  const paused = room.status === "paused";
  const quiz = analyseQuiz(room.students);
  const report = useClassReport(room.id, refresh);
  const reportProps = { room, quiz, readOnly, state: report, enough: room.students.filter((s) => s.completed > 0).length >= MIN_FINISHED, disabled: !hydrated, onOpen: () => openTab("report") };

  /** Runs one button's work; `work` returns false when the student or room is already gone. */
  function run(j: Job, work: () => Promise<boolean | void>) {
    if (pending) return;
    setJob(j);
    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        const done = await work();
        if (done === false) setError(t("gone"));
        await refresh();
      } catch (e) {
        unstable_rethrow(e); // signed out or room deleted: let Next.js open the other page
        setError(te(e instanceof TypeError || !navigator.onLine ? "offline" : "generic"));
      }
    });
  }

  const togglePause = () =>
    run("status", async () => {
      if (!(await setRoomPausedAction(room.id, !paused))) return false;
      setNotice(t(paused ? "reopenedNotice" : "pausedNotice"));
    });
  const saveSize = (text: string) =>
    run("size", async () => {
      if (!(await setClassSizeAction(room.id, text))) return false;
      setNotice(t("settings.sizeSaved"));
    });
  const mark = (item: ReviewItem, correct: boolean) => run("mark", () => markQuizAnswerAction(room.id, item.studentId, item.phase, item.question, correct));
  const confirmed = () =>
    run(confirm!.kind, async () => {
      if (confirm!.kind === "delete") return deleteRoomAction(room.id);
      const { id, nickname } = confirm!.student;
      if (confirm!.kind === "reset") {
        const pin = await resetPinAction(id);
        setConfirm(null);
        if (!pin) return false;
        setNewPin({ name: nickname, pin });
        return;
      }
      const removed = await removeStudentAction(id);
      setConfirm(null);
      setOpenId(null);
      if (!removed) return false;
      setNotice(t("removedNotice", { name: nickname }));
    });
  function ask(c: Confirm) {
    setError(null);
    setConfirm(c);
  }

  const alert = error && <FormAlert>{error}</FormAlert>;
  const Title = readOnly ? "h2" : "h1"; // /demo has its own h1
  return (
    <>
      <Card className="flex flex-col gap-4 bg-linear-to-r from-indigo/10 to-transparent md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <Title className="text-2xl font-bold wrap-anywhere">{room.name}</Title>
          {locked ? <SampleBadge /> : <Badge tone={paused ? "warning" : "success"}>{tr(paused ? "paused" : "open")}</Badge>}
        </div>
        {locked ? <SampleNote readOnly={readOnly} className="md:max-w-md" /> : <div className="flex shrink-0 flex-col gap-4 md:items-end md:gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <RoomCode code={room.code} />
            <AutoRefresh on={auto} onChange={setAuto} disabled={!hydrated} />
          </div>
          <div role="group" aria-label={t("roomActions")} className="grid grid-cols-2 gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap md:border-0 md:pt-0">
            <Button
              variant={paused ? "teal" : "warning"}
              onClick={togglePause}
              disabled={!hydrated || pending}
              loading={busy("status")}
              icon={paused ? <Play className={icon} aria-hidden="true" /> : <Pause className={icon} aria-hidden="true" />}
              className="max-sm:px-2"
            >
              {t(paused ? "reopen" : "pause")}
            </Button>
            <Button onClick={() => void refresh()} disabled={!hydrated || loading} icon={<RefreshCw className={cn(icon, loading && "animate-spin")} aria-hidden="true" />} className="max-sm:px-2 sm:order-last">
              {t("refresh")}
            </Button>
            <Button onClick={() => setPicking(true)} disabled={!hydrated || pending || room.students.length === 0} icon={<KeyRound className={icon} aria-hidden="true" />} className="max-sm:col-span-2">
              {t("resetStudentPin")}
            </Button>
          </div>
        </div>}
      </Card>

      {!student && !confirm && alert}
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      {paused && !notice && tab !== "settings" && (
        <p className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>{t("pausedInfo")}</span>
        </p>
      )}

      <Tabs
        label={tn("teacherSections")}
        items={TABS.map(([id, Icon]) => ({
          label: t(`tabs.${id}`),
          icon: <Icon className="size-5 shrink-0" aria-hidden="true" />,
          href: id === "class" ? pathname : `${pathname}?tab=${id}`,
          active: id === tab,
          onSelect: () => openTab(id),
        }))}
      />

      {tab === "class" && (
        <>
          <Overview room={room} quiz={quiz} />
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem]">
            <section aria-labelledby="students" className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border px-4 py-3">
                <h2 id="students" className="text-lg font-semibold">{t("progressTitle")}</h2>
                {room.students.length > 0 && <p className="text-sm text-text-muted">{t("studentCount", { count: room.students.length })}</p>}
              </div>
              {room.students.length > 0 ? (
                <StudentTable
                  students={room.students}
                  now={room.now}
                  disabled={!hydrated || pending}
                  onOpen={(id) => { setError(null); setOpenId(id); }}
                  onReset={locked ? undefined : (id) => ask({ kind: "reset", student: room.students.find((s) => s.id === id)! })}
                />
              ) : (
                <EmptyState
                  className="border-0! bg-transparent! shadow-none!"
                  icon={<Users className="size-7" aria-hidden="true" />}
                  title={t("emptyTitle")}
                  description={t("emptyText", { code: room.code })}
                  action={<CopyCodeButton code={room.code} full />}
                />
              )}
            </section>
            <ReportPanel {...reportProps} />
          </div>
        </>
      )}
      {tab === "report" && <ReportPanel {...reportProps} wide />}
      {tab === "ideas" && (room.students.some((s) => s.idea) ? <IdeasWall students={room.students} /> : <EmptyTab kind="ideasWall" onBack={() => openTab("class")} />)}
      {tab === "quiz" && (quiz.all.before ? <QuizTab quiz={quiz} disabled={!hydrated || pending} onMark={readOnly ? undefined : mark} /> : <EmptyTab kind="quizTab" onBack={() => openTab("class")} />)}
      {tab === "settings" && (
        <RoomSettings
          room={room}
          readOnly={readOnly}
          disabled={!hydrated || pending}
          pausing={busy("status")}
          onPause={togglePause}
          saving={busy("size")}
          onSaveSize={saveSize}
          onDelete={() => ask({ kind: "delete" })}
        />
      )}

      {/* Without internet: on every tab, because all of them show old numbers then. */}
      {!locked && (tab === "class" || offline) && <p className={cn("flex items-center gap-2 text-sm", offline ? "text-warning" : "text-text-subtle")}>
        <span className={cn("size-2 shrink-0 rounded-full", offline ? "bg-warning" : "bg-success")} aria-hidden="true" />
        {/* The server and the browser may put a different kind of space before AM/PM. */}
        <span role={offline ? "status" : undefined} suppressHydrationWarning>
          {t(offline ? "offline" : auto ? "updated" : "updatedManual", { time: format.dateTime(new Date(room.now), { hour: "numeric", minute: "2-digit" }) })}
        </span>
      </p>}

      {picking && (
        <Dialog title={t("pickTitle")} onClose={() => setPicking(false)}>
          <p className="text-text-muted">{t("pickText")}</p>
          <ul className="flex flex-col gap-2">
            {room.students.map((s) => (
              <li key={s.id}>
                <Button
                  onClick={() => {
                    setPicking(false);
                    ask({ kind: "reset", student: s });
                  }}
                  className="w-full justify-start! gap-3! py-1 text-left wrap-anywhere"
                >
                  <StudentAvatar avatar={s.avatar} name={s.nickname} />
                  {s.nickname}
                </Button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" onClick={() => setPicking(false)}>{t("cancel")}</Button>
        </Dialog>
      )}

      {student && (
        <StudentPanel
          key={student.id}
          workUrl={`${readOnly ? "/demo" : `/teacher/rooms/${room.id}`}/students/${student.id}/answers`}
          locked={locked}
          student={student}
          now={room.now}
          onClose={() => setOpenId(null)}
          onReset={() => ask({ kind: "reset", student })}
          onRemove={() => ask({ kind: "remove", student })}
          pending={pending}
        >
          {!confirm && alert}
        </StudentPanel>
      )}

      {confirm && (
        <Dialog
          title={confirm.kind === "delete" ? t("deleteTitle", { name: room.name }) : t(`${confirm.kind}Title`, { name: confirm.student.nickname })}
          onClose={() => !pending && setConfirm(null)}
        >
          <p>{confirm.kind === "delete" ? t("deleteWarning", { count: room.students.length }) : confirm.kind === "reset" ? t("resetHelp") : t("removeWarning", { name: confirm.student.nickname })}</p>
          {alert}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            {/* First, so it has the focus: pressing Enter by accident deletes nothing. */}
            <Button onClick={() => setConfirm(null)} disabled={pending}>{t("cancel")}</Button>
            <Button variant={confirm.kind === "reset" ? "warning" : "danger"} onClick={confirmed} loading={busy(confirm.kind)} loadingLabel={confirm.kind === "reset" ? t("resetting") : undefined}>
              {t(({ delete: "deleteRoom", remove: "removeStudent", reset: "resetPin" } as const)[confirm.kind])}
            </Button>
          </div>
        </Dialog>
      )}

      {newPin && (
        <Dialog title={t("newPinTitle", { name: newPin.name })} onClose={() => setNewPin(null)}>
          <NewPin pin={newPin.pin} />
          <p>{t("newPinHow", { code: room.code, name: newPin.name })}</p>
          <p className="font-semibold text-warning">{t("newPinOnce")}</p>
          <Button variant="primary" size="lg" onClick={() => setNewPin(null)}>{t("newPinDone")}</Button>
        </Dialog>
      )}
    </>
  );
}

/** The four numbers at the top. All of them are counted from the students' saved work. */
function Overview({ room, quiz: { before, after, waiting } }: { room: RoomDetail; quiz: QuizAnalysis }) {
  const t = useTranslations("room");
  const format = useFormatter();
  const { students } = room;
  // The furthest chapter anyone has finished, and by how many.
  const furthest = CHAPTER_KEYS.findLastIndex((_, i) => students.some((s) => s.chapters[i].status === "done"));
  const finished = students.filter((s) => s.chapters[furthest]?.status === "done").length;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label={t("statJoined")}
        value={format.number(students.length)}
        unit={room.classSize !== null && `/ ${format.number(room.classSize)}`}
        change={room.joinedToday ? t("joinedToday", { count: room.joinedToday }) : t("noneToday")}
        icon={<Users className="size-6" aria-hidden="true" />}
      />
      <StatCard
        tone="indigo"
        label={t("statProgress")}
        value={format.number(room.averageCompleted, { maximumFractionDigits: 1 })}
        unit={`/ ${CHAPTER_COUNT}`}
        icon={<ChartColumn className="size-6" aria-hidden="true" />}
      >
        <ProgressBar
          value={(room.averageCompleted / CHAPTER_COUNT) * 100}
          label={furthest < 0 ? t("noneFinished") : t("finishedChapter", { count: finished, n: furthest + 1 })}
        />
      </StatCard>
      <StatCard
        tone="coral"
        label={t("statIdeas")}
        value={format.number(room.ideas.total)}
        change={room.ideas.today ? t("ideasToday", { count: room.ideas.today }) : t("noneToday")}
        icon={<Lightbulb className="size-6" aria-hidden="true" />}
      />
      <StatCard
        tone="violet"
        label={t("statQuiz")}
        value={before === null || after === null ? "—" : format.number(after - before, { maximumFractionDigits: 1, signDisplay: "exceptZero" })}
        unit={before !== null && after !== null && t("statQuizUnit")}
        change={
          <>
            {before === null || after === null ? t("statQuizNone") : t("statQuizFrom", { before: format.number(before, { maximumFractionDigits: 1 }), after: format.number(after, { maximumFractionDigits: 1 }) })}
            {waiting > 0 && <span className="block text-warning">{t("quizTab.waiting", { count: waiting })}</span>}
          </>
        }
        icon={<TrendingUp className="size-6" aria-hidden="true" />}
      />
    </div>
  );
}

function AutoRefresh({ on, onChange, disabled }: { on: boolean; onChange: (on: boolean) => void; disabled: boolean }) {
  const t = useTranslations("room");
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex min-h-tap cursor-pointer items-center gap-3 rounded-control px-1 text-left text-sm disabled:cursor-not-allowed"
    >
      <span className="flex flex-col leading-tight">
        <span className="font-semibold">{t("autoRefresh")}</span>
        <span className="text-text-muted">{t("everySeconds")}</span>
      </span>
      <span aria-hidden="true" className={cn("flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors", on ? "border-teal bg-teal/35" : "border-border-strong bg-input")}>
        <span className={cn("size-5 rounded-full transition-transform", on ? "translate-x-5 bg-teal-soft" : "bg-text-muted")} />
      </span>
    </button>
  );
}

/** Students tap pictures, not digits, so the teacher gets the pictures, in order. */
function NewPin({ pin }: { pin: string }) {
  const t = useTranslations("join");
  return (
    <ol className="grid grid-cols-4 gap-2">
      {[...pin].map((digit, i) => {
        const picture = PIN_PICTURES[Number(digit) - 1];
        const { Icon, tone } = PIN_ART[picture];
        return (
          <li key={i} className="flex flex-col items-center gap-1 rounded-control border border-amber/70 bg-warning-tint px-1 py-3 text-center text-sm font-semibold">
            <span className="text-text-muted tabular-nums" aria-hidden="true">{i + 1}</span>
            <Icon className={cn("size-9", tone)} aria-hidden="true" />
            {t(`pictures.${picture}`)}
          </li>
        );
      })}
    </ol>
  );
}

/** One student's choices and answers, loaded when their panel opens. "failed": no internet or a server problem. */
function useAnswers(url: string) {
  const [answers, setAnswers] = useState<DescribedWork | "loading" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(new Error("timeout")), 20_000);
    let left = false;
    fetch(url, { cache: "no-store", signal: stop.signal })
      .then(async (answer) => {
        if (!answer.ok || answer.redirected) throw new Error(`HTTP ${answer.status}`);
        const work: DescribedWork = await answer.json();
        if (!left) setAnswers(work);
      })
      .catch(() => !left && setAnswers("failed"))
      .finally(() => clearTimeout(timer));
    return () => {
      left = true;
      clearTimeout(timer);
      stop.abort();
    };
  }, [url, attempt]);
  const retry = () => {
    setAnswers("loading");
    setAttempt((n) => n + 1);
  };
  return { answers, retry };
}

function StudentPanel({
  workUrl,
  locked,
  student,
  now,
  onClose,
  onReset,
  onRemove,
  pending,
  children,
}: {
  workUrl: string;
  locked: boolean;
  student: RoomStudent;
  now: string;
  onClose: () => void;
  onReset: () => void;
  onRemove: () => void;
  pending: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("room");
  const tu = useTranslations("ui");
  const tc = useTranslations("chapters");
  const tch = useTranslations("chapter");
  const format = useFormatter();
  const lastActive = useLastActive(now);
  const { answers, retry } = useAnswers(workUrl);
  const tones = { done: "success", started: "info", open: "neutral", locked: "neutral" } as const;
  return (
    <Dialog
      panel
      onClose={onClose}
      title={
        <span className="flex items-center gap-3 pr-12">
          <StudentAvatar avatar={student.avatar} name={student.nickname} />
          {student.nickname}
        </span>
      }
    >
      <IconButton label={t("close")} onClick={onClose} className="absolute top-3 right-3">
        <X className="size-6" aria-hidden="true" />
      </IconButton>
      {locked && (
        <div className="flex flex-col items-start gap-2">
          <SampleBadge />
          <p className="text-sm text-text-muted">{t("sampleStudent")}</p>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <dt className="text-sm text-text-muted">{t("points")}</dt>
          <dd className="font-semibold text-amber">{t("pointsValue", { points: format.number(student.points) })}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">{tu("lastActive")}</dt>
          <dd className="font-semibold">{lastActive(student.lastActiveAt)}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">{t("joinedOn")}</dt>
          <dd className="font-semibold">{format.dateTime(new Date(student.joinedAt), { day: "numeric", month: "short", year: "numeric" })}</dd>
        </div>
      </dl>

      <section aria-labelledby="work" className="flex flex-col gap-3">
        <h3 id="work" className="text-lg font-semibold">{t("workTitle")}</h3>
        {answers === "loading" && <p role="status" className="text-text-muted">{t("answersLoading")}</p>}
        {answers === "failed" && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="alert" className="text-danger">{t("answersFailed")}</p>
            <Button onClick={retry}>{t("tryAgain")}</Button>
          </div>
        )}
        <ol className="divide-y divide-border rounded-card border border-border">
          {CHAPTER_KEYS.map((key, i) => {
            const { status } = student.chapters[i];
            const work = typeof answers === "object" ? answers : null;
            const mine = work?.answers.filter((a) => a.chapter === i + 1) ?? [];
            const choices = work?.choices.filter((c) => c.chapter === i + 1) ?? [];
            return (
              <li key={key} className="flex flex-col gap-3 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex flex-col">
                    <span className="text-sm text-text-muted">{tch("title", { n: i + 1 })}</span>
                    <span className="font-semibold">{tc(key)}</span>
                  </span>
                  <Badge tone={tones[status]} icon={status === "open" ? false : undefined} className="shrink-0">
                    {t(`chapterStatus.${status}`)}
                  </Badge>
                </div>
                {choices.map((c, n) => <ChoiceCard key={n} choice={c} />)}
                {mine.map((a, n) => <AnswerCard key={n} answer={a} forTeacher />)}
                {work && !mine.length && !choices.length && (status === "done" || status === "started") && (
                  <p className="text-sm text-text-subtle">{t("noAnswers")}</p>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      <QuizWork quiz={student.quiz} />

      {children}
      {!locked && <><div className="flex flex-col gap-2">
        <Button onClick={onReset} disabled={pending} icon={<KeyRound className={icon} aria-hidden="true" />}>
          {t("resetPin")}
        </Button>
        <p className="text-sm text-text-muted">{t("resetHelp")}</p>
      </div>
      <Button variant="danger" onClick={onRemove} disabled={pending} icon={<UserMinus className={icon} aria-hidden="true" />} className="mt-4">
        {t("removeStudent")}
      </Button></>}
    </Dialog>
  );
}
