"use client";

import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button, IconButton } from "./button";

/**
 * Copies a room code (or, with a `label`, something else) and says so for 2 seconds. `full`: a wide button with text;
 * otherwise a 48px icon. If the browser refuses (old phone, no permission) it says that instead.
 */
export function CopyCodeButton({ code, label, full = false, className }: { code: string; label?: string; full?: boolean; className?: string }) {
  const t = useTranslations("ui");
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  const icon = <Icon className="size-5" aria-hidden="true" />;
  const message = state === "copied" ? t("copied") : state === "failed" ? t("copyFailed") : "";
  return (
    <>
      {full ? (
        <Button size="lg" onClick={() => void copy()} icon={icon} className={className}>
          {message || t("copyCode")}
        </Button>
      ) : (
        <IconButton label={message || label || t("copyRoomCode", { code })} onClick={() => void copy()} className={className}>
          {icon}
        </IconButton>
      )}
      <span role="status" className="sr-only">{message}</span>
    </>
  );
}
