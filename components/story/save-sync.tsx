"use client";

import { CloudOff, Pause } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/button";
import { outbox, type OutboxState } from "@/lib/story/outbox";

const NOTHING: OutboxState = { waiting: null, changes: 0 };

/**
 * On every student page: sends progress still waiting on this phone (when the page opens, when
 * the internet is back, when the student returns to the tab), and says so while it can't.
 */
export function SaveSync({ studentId }: { studentId: string }) {
  const t = useTranslations("player");
  const router = useRouter();
  const path = usePathname();
  const { waiting, changes } = useSyncExternalStore(outbox.subscribe, outbox.getState, () => NOTHING);

  useEffect(() => {
    const send = () => void outbox.flush(studentId);
    const visible = () => document.visibilityState === "visible" && send();
    send();
    window.addEventListener("online", send);
    document.addEventListener("visibilitychange", visible);
    return () => {
      outbox.stop();
      window.removeEventListener("online", send);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [studentId]);

  // New points or a finished chapter: update the header and the map.
  const shown = useRef(changes);
  useEffect(() => {
    if (shown.current === changes) return;
    shown.current = changes;
    router.refresh();
  }, [changes, router]);

  // The teacher paused the room: load the page again, which leads to the notebook.
  useEffect(() => {
    if (waiting === "paused" && path !== "/student/notebook") router.refresh();
  }, [waiting, path, router]);

  return (
    <div role="status">
      {waiting && (
        <div className="flex flex-wrap items-center gap-3 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          {waiting === "paused" ? <Pause className="size-5 shrink-0" aria-hidden="true" /> : <CloudOff className="size-5 shrink-0" aria-hidden="true" />}
          <p className="min-w-0 flex-1">{t(waiting === "paused" ? "pausedSave" : waiting)}</p>
          {waiting === "refused" && <ButtonLink href="/student/join">{t("joinAgain")}</ButtonLink>}
        </div>
      )}
    </div>
  );
}
