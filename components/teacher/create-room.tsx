"use client";

import { Plus, School } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { cleanRoomName, ROOM_NAME_MAX } from "@/lib/room-name";
import { createRoomAction } from "@/lib/teacher-actions";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * Top of the rooms page: title, "Create room" button, and below them the empty state, the
 * form, or the new room's code. Only one of those shows at a time.
 */
export function CreateRoom({ hasRooms }: { hasRooms: boolean }) {
  const t = useTranslations("rooms");
  const te = useTranslations("authErrors");
  const hydrated = useHydrated();
  const [pending, startTransition] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // When the code appears, move focus to it so screen readers read it out.
  const createdHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (created) createdHeading.current?.focus();
  }, [created]);

  function openForm() {
    setCreated(null);
    setNameError(null);
    setError(null);
    setFormOpen(true);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("roomName") ?? "");
    setError(null);
    setNameError(null);
    if (!cleanRoomName(name)) return setNameError(t("nameMissing"));
    startTransition(async () => {
      try {
        const room = await createRoomAction(name);
        if (!room) return setNameError(t("nameMissing"));
        setCreated(room);
        setFormOpen(false);
      } catch (e) {
        unstable_rethrow(e); // signed out: let Next.js open the sign-in page
        setError(te(e instanceof TypeError || !navigator.onLine ? "offline" : "generic"));
      }
    });
  }

  const plus = <Plus className="size-5" aria-hidden="true" />;
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-text-muted">{t("subtitle")}</p>
        </div>
        {!formOpen && (hasRooms || created) && (
          <Button variant={created ? "secondary" : "primary"} onClick={openForm} disabled={!hydrated} icon={plus}>
            {t("createRoom")}
          </Button>
        )}
      </div>

      {formOpen && (
        <Card className="w-full max-w-xl self-center">
          <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <h2 className="text-xl font-semibold">{t("formTitle")}</h2>
            <TextField
              name="roomName"
              label={t("name")}
              helper={t("nameHelp")}
              error={nameError}
              placeholder={t("namePlaceholder")}
              maxLength={ROOM_NAME_MAX}
              autoComplete="off"
              autoFocus
              required
              icon={<School className="size-5" aria-hidden="true" />}
            />
            {error && <FormAlert>{error}</FormAlert>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setFormOpen(false)} disabled={pending}>{t("cancel")}</Button>
              <Button type="submit" variant="primary" loading={pending} loadingLabel={t("creating")}>{t("createRoom")}</Button>
            </div>
          </form>
        </Card>
      )}

      {created && !formOpen && (
        <section className="flex flex-col items-center gap-4 rounded-card border border-amber/70 bg-warning-tint px-4 py-8 text-center">
          <h2 ref={createdHeading} tabIndex={-1} className="text-xl font-semibold focus:outline-none">
            {t("ready", { name: created.name })}
          </h2>
          <p className="text-[clamp(3rem,16vw,8rem)] leading-none font-bold whitespace-nowrap text-amber tabular-nums">{created.code}</p>
          <p className="text-lg">{t("boardTip")}</p>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <CopyCodeButton code={created.code} full className="w-full" />
            <Button variant="ghost" onClick={() => setCreated(null)}>{t("done")}</Button>
          </div>
        </section>
      )}

      {!hasRooms && !formOpen && !created && (
        <EmptyState
          icon={<School className="size-7" aria-hidden="true" />}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={<Button variant="primary" onClick={openForm} disabled={!hydrated} icon={plus}>{t("createRoom")}</Button>}
        />
      )}
    </>
  );
}
