// The room page's settings, and what the Ideas Wall and Quiz Analysis tabs show while they are empty.
import { ArrowLeft, ChartColumn, Lightbulb, Pause, Play, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { SampleBadge, SampleNote } from "@/components/demo/sample-note";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/field";
import type { RoomDetail } from "@/lib/backend/rooms";
import { cn } from "@/lib/cn";
import { CLASS_SIZE_MAX, cleanClassSize } from "@/lib/room-name";

const Medallion = ({ icon, tone }: { icon: ReactNode; tone: string }) => (
  <span className={cn("flex size-16 items-center justify-center rounded-full bg-linear-to-br ring-8 ring-white/4", tone)}>{icon}</span>
);

/** Nobody has an idea or a quiz yet: what will be here, and the way back to the class. */
export function EmptyTab({ kind, onBack }: { kind: "ideasWall" | "quizTab"; onBack: () => void }) {
  const t = useTranslations("room");
  const ideas = kind === "ideasWall";
  const Icon = ideas ? Lightbulb : ChartColumn;
  return (
    <Card className="relative flex flex-col items-center gap-4 overflow-hidden px-6 py-10 text-center md:py-14">
      {/* A faint drawing of what will be here. Decoration only: no numbers, no words. */}
      <span aria-hidden="true" className="flex items-end justify-center gap-3">
        {ideas ? (
          <>
            <Note className="-rotate-6 border-teal/40 from-teal/20" />
            <Note className="h-24 border-amber/50 from-amber/20" icon />
            <Note className="rotate-6 border-violet/40 from-violet/20" />
          </>
        ) : (
          <Medallion icon={<Icon className="size-8" aria-hidden="true" />} tone="from-indigo/40 to-magenta/25 text-indigo" />
        )}
      </span>
      <h2 className="text-xl font-semibold">{t(`${kind}.title`)}</h2>
      <p className="max-w-md text-text-muted">{t(`${kind}.text`)}</p>
      {ideas && <p className="max-w-md text-text-muted">{t("ideasWall.hint")}</p>}
      <Button onClick={onBack} icon={<ArrowLeft className="size-5" aria-hidden="true" />}>{t("toDashboard")}</Button>
    </Card>
  );
}

const Note = ({ className, icon = false }: { className: string; icon?: boolean }) => (
  <span className={cn("flex h-20 w-20 flex-col gap-2 rounded-control border bg-linear-to-b to-transparent p-3", className)}>
    {icon && <Lightbulb className="size-6 self-center text-amber" />}
    <span className="h-1.5 rounded-full bg-surface-3" />
    <span className="h-1.5 w-2/3 rounded-full bg-surface-3" />
    {!icon && <span className="h-1.5 w-4/5 rounded-full bg-surface-3" />}
  </span>
);

/** Optional: shows "6 / 32" joined on the dashboard. Saving it empty takes it away again. */
function ClassSize({ saved, disabled, saving, onSave }: { saved: number | null; disabled: boolean; saving: boolean; onSave: (text: string) => void }) {
  const t = useTranslations("room.settings");
  const [text, setText] = useState(saved === null ? "" : String(saved));
  const [wrong, setWrong] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const ok = cleanClassSize(text) !== undefined;
        setWrong(!ok);
        if (ok) onSave(text);
      }}
      className="flex items-start gap-2 border-t border-border pt-4"
    >
      <div className="min-w-0 flex-1">
        <TextField
          label={t("size")}
          name="classSize"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setWrong(false);
          }}
          helper={t("sizeHelp")}
          error={wrong && t("sizeWrong", { max: CLASS_SIZE_MAX })}
        />
      </div>
      {/* Level with the box, below the label's line. */}
      <Button type="submit" variant="teal" disabled={disabled || cleanClassSize(text) === saved} loading={saving} className="mt-7 shrink-0">
        {t("save")}
      </Button>
    </form>
  );
}

export function RoomSettings({
  room,
  readOnly,
  disabled,
  pausing,
  onPause,
  saving,
  onSaveSize,
  onDelete,
}: {
  room: RoomDetail;
  readOnly: boolean;
  disabled: boolean;
  pausing: boolean;
  onPause: () => void;
  saving: boolean;
  onSaveSize: (text: string) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("room");
  const tr = useTranslations("rooms");
  const paused = room.status === "paused";
  if (room.locked) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <h2 className="text-lg font-semibold">{t("settings.details")}</h2>
        <SampleBadge />
        <p className="font-semibold wrap-anywhere">{room.name}</p>
        <SampleNote readOnly={readOnly} settings />
      </Card>
    );
  }
  const row = "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between";
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("settings.details")}</h2>
        <dl className="divide-y divide-border">
          <div className="pb-3">
            <dt className="text-sm text-text-muted">{t("settings.name")}</dt>
            <dd className="font-semibold wrap-anywhere">{room.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2">
            <div>
              <dt className="text-sm text-text-muted">{t("settings.code")}</dt>
              <dd className="font-bold tracking-wider text-amber tabular-nums">{room.code}</dd>
            </div>
            <CopyCodeButton code={room.code} className="text-amber" />
          </div>
          <div className="flex items-center justify-between gap-3 pt-3">
            <dt className="text-sm text-text-muted">{t("settings.status")}</dt>
            <dd><Badge tone={paused ? "warning" : "success"}>{tr(paused ? "paused" : "open")}</Badge></dd>
          </div>
        </dl>
        <ClassSize saved={room.classSize} disabled={disabled} saving={saving} onSave={onSaveSize} />
      </Card>
      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t("settings.access")}</h2>
          <div className={row}>
            <p className="text-text-muted">{t(paused ? "pausedInfo" : "settings.openInfo")}</p>
            <Button
              variant={paused ? "teal" : "warning"}
              onClick={onPause}
              disabled={disabled}
              loading={pausing}
              icon={paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
              className="shrink-0"
            >
              {t(paused ? "reopen" : "pause")}
            </Button>
          </div>
        </Card>
        <Card className="flex flex-col gap-3 border-danger-solid/40!">
          <h2 className="text-lg font-semibold">{t("settings.danger")}</h2>
          <div className={row}>
            <p className="text-text-muted">{t("deleteHelp")}</p>
            <Button variant="danger" onClick={onDelete} disabled={disabled} icon={<Trash2 className="size-5" aria-hidden="true" />} className="shrink-0">
              {t("deleteRoom")}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
