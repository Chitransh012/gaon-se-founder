"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { browserBackend } from "@/lib/backend/browser";

/** Ends the session on the backend and removes the session cookie, then goes to sign-in. */
export function SignOutButton() {
  const t = useTranslations("teacherAuth");
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await browserBackend().auth.signOut();
    router.replace("/teacher/login");
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      onClick={() => void onClick()}
      loading={pending}
      loadingLabel={t("signingOut")}
      aria-label={t("signOut")}
      icon={<LogOut className="size-5" aria-hidden="true" />}
      className="px-3"
    >
      <span className="hidden sm:inline">{t("signOut")}</span>
    </Button>
  );
}
