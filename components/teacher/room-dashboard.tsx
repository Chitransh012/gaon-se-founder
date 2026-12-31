"use client";

import { KeyRound, Lightbulb, Pause, Play, RefreshCw, Trash2, UserMinus, Users, X } from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { PIN_ART, StudentAvatar } from "@/components/student/pictures";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { RoomCode } from "@/components/ui/app-header";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card, StatCard } from "@/components/ui/card";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress";
import { StudentTable, useLastActive } from "@/components/ui/student-table";
import type { RoomDetail, RoomStudent } from "@/lib/backend/rooms";
import { CHAPTER_COUNT, CHAPTER_KEYS } from "@/lib/chapters";
import { cn } from "@/lib/cn";
import { deleteRoomAction, removeStudentAction, resetPinAction } from "@/lib/student-actions";
import { PIN_PICTURES } from "@/lib/students/rules";
import { setRoomPausedAction } from "@/lib/teacher-actions";
import { useHydrated } from "@/lib/use-hydrated";

const REFRESH_MS = 30_000;
const icon = "size-5";

/** Keeps the room's data fresh: every 30 seconds while the page is on screen, and on request. */
function useRoom(initial: RoomDetail) {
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

  useEffect(() => {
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
      latest.current?.abort();
      latest.current = null;
    };
  }, [refresh]);

  return { room, loading, offline, refresh };
}

type Confirm = { kind: "remove"; student: RoomStudent } | { kind: "delete" };
type Job = "status" | "reset" | "remove" | "delete";

export function RoomDashboard({ initial }: { initial: RoomDetail }) {
  const t = useTranslations("room");
  const tr = useTranslations("rooms");
  const te = useTranslations("authErrors");
  const format = useFormatter();
  const hydrated = useHydrated();
  const { room, loading, offline, refresh } = useRoom(initial);

  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [newPin, setNewPin] = useState<{ name: string; pin: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [job, setJob] = useState<Job | null>(null);
  const busy = (j: Job) => pending && job === j;

  const student = room.students.find((s) => s.id === openId); // gone from the room: the panel closes
  const paused = room.status === "paused";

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
  const resetPin = (s: RoomStudent) =>
    run("reset", async () => {
      const pin = await resetPinAction(s.id);
      if (!pin) return false;
      setNewPin({ name: s.nickname, pin });
    });
  const confirmed = () =>
    run(confirm!.kind, async () => {
      if (confirm!.kind === "delete") return deleteRoomAction(room.id);
      const { id, nickname } = confirm!.student;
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
  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col items-start gap-2">
          <h1 className="text-2xl font-bold wrap-anywhere lg:text-3xl">{room.name}</h1>
          <Badge tone={paused ? "warning" : "success"}>{tr(paused ? "paused" : "open")}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RoomCode code={room.code} />
          <Button
            variant={paused ? "teal" : "warning"}
            onClick={togglePause}
            disabled={!hydrated || pending}
            loading={busy("status")}
            icon={paused ? <Play className={icon} aria-hidden="true" /> : <Pause className={icon} aria-hidden="true" />}
          >
            {t(paused ? "reopen" : "pause")}
          </Button>
          <Button onClick={() => void refresh()} disabled={!hydrated || loading} icon={<RefreshCw className={cn(icon, loading && "animate-spin")} aria-hidden="true" />}>
            {t("refresh")}
          </Button>
        </div>
      </div>

      {!student && !confirm && alert}
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      {paused && !notice && (
        <p className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>{t("pausedInfo")}</span>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("statJoined")} value={room.students.length} icon={<Users className="size-6" aria-hidden="true" />} />
        <StatCard label={t("statProgress")} value={format.number(room.averageCompleted, { maximumFractionDigits: 1 })} unit={`/ ${CHAPTER_COUNT}`}>
          <ProgressBar value={(room.averageCompleted / CHAPTER_COUNT) * 100} label={t("statProgressBar")} />
        </StatCard>
        {/* Nothing saves ideas yet: count them here when the chapters do. */}
        <StatCard label={t("statIdeas")} value={0} change={t("statIdeasSoon")} icon={<Lightbulb className="size-6" aria-hidden="true" />} />
      </div>

      <section aria-labelledby="students" className="flex flex-col gap-3">
        <h2 id="students" className="text-xl font-semibold">{t("progressTitle")}</h2>
        {room.students.length > 0 ? (
          <StudentTable students={room.students} now={room.now} onOpen={(id) => { setError(null); setOpenId(id); }} />
        ) : (
          <EmptyState
            icon={<Users className="size-7" aria-hidden="true" />}
            title={t("emptyTitle")}
            description={t("emptyText", { code: room.code })}
            action={<CopyCodeButton code={room.code} full />}
          />
        )}
        <p className={cn("flex items-center gap-2 text-sm", offline ? "text-warning" : "text-text-subtle")}>
          <span className={cn("size-2 shrink-0 rounded-full", offline ? "bg-warning" : "bg-success")} aria-hidden="true" />
          {/* The server and the browser may put a different kind of space before AM/PM. */}
          <span role={offline ? "status" : undefined} suppressHydrationWarning>
            {t(offline ? "offline" : "updated", { time: format.dateTime(new Date(room.now), { hour: "numeric", minute: "2-digit" }) })}
          </span>
        </p>
      </section>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-text-muted">{t("deleteHelp")}</p>
        <Button variant="danger" onClick={() => ask({ kind: "delete" })} disabled={!hydrated || pending} icon={<Trash2 className={icon} aria-hidden="true" />} className="shrink-0">
          {t("deleteRoom")}
        </Button>
      </Card>

      {student && (
        <StudentPanel
          student={student}
          now={room.now}
          onClose={() => setOpenId(null)}
          onReset={() => resetPin(student)}
          onRemove={() => ask({ kind: "remove", student })}
          pending={pending}
          resetting={busy("reset")}
        >
          {!confirm && alert}
        </StudentPanel>
      )}

      {confirm && (
        <Dialog
          title={confirm.kind === "delete" ? t("deleteTitle", { name: room.name }) : t("removeTitle", { name: confirm.student.nickname })}
          onClose={() => !pending && setConfirm(null)}
        >
          <p>{confirm.kind === "delete" ? t("deleteWarning", { count: room.students.length }) : t("removeWarning", { name: confirm.student.nickname })}</p>
          {alert}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            {/* First, so it has the focus: pressing Enter by accident deletes nothing. */}
            <Button onClick={() => setConfirm(null)} disabled={pending}>{t("cancel")}</Button>
            <Button variant="danger" onClick={confirmed} loading={busy(confirm.kind)}>
              {t(confirm.kind === "delete" ? "deleteRoom" : "removeStudent")}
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

function StudentPanel({
  student,
  now,
  onClose,
  onReset,
  onRemove,
  pending,
  resetting,
  children,
}: {
  student: RoomStudent;
  now: string;
  onClose: () => void;
  onReset: () => void;
  onRemove: () => void;
  pending: boolean;
  resetting: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("room");
  const tu = useTranslations("ui");
  const tc = useTranslations("chapters");
  const tch = useTranslations("chapter");
  const format = useFormatter();
  const lastActive = useLastActive(now);
  const tones = { done: "success", started: "info", new: "neutral" } as const;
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
      <dl className="grid grid-cols-2 gap-3">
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
        <p className="text-sm text-text-muted">{t("workSoon")}</p>
        <ol className="divide-y divide-border rounded-card border border-border">
          {CHAPTER_KEYS.map((key, i) => (
            <li key={key} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="flex flex-col">
                <span className="text-sm text-text-muted">{tch("title", { n: i + 1 })}</span>
                <span className="font-semibold">{tc(key)}</span>
              </span>
              <Badge tone={tones[student.chapters[i]]} icon={student.chapters[i] === "new" ? false : undefined} className="shrink-0">
                {t(`chapterStatus.${student.chapters[i]}`)}
              </Badge>
            </li>
          ))}
        </ol>
      </section>

      {children}
      <div className="flex flex-col gap-2">
        <Button onClick={onReset} disabled={pending} loading={resetting} loadingLabel={t("resetting")} icon={<KeyRound className={icon} aria-hidden="true" />}>
          {t("resetPin")}
        </Button>
        <p className="text-sm text-text-muted">{t("resetHelp")}</p>
      </div>
      <Button variant="danger" onClick={onRemove} disabled={pending} icon={<UserMinus className={icon} aria-hidden="true" />} className="mt-4">
        {t("removeStudent")}
      </Button>
    </Dialog>
  );
}
