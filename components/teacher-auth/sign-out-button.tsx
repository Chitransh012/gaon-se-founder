"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { OfflineToast } from "@/components/states/pending";
import { Button } from "@/components/ui/button";
import { browserBackend } from "@/lib/backend/browser";

/** Ends the session on the backend and removes the session cookie, then goes to sign-in. */
export function SignOutButton() {
  const t = useTranslations("teacherAuth");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onClick() {
    setPending(true);
    const { error } = await browserBackend().auth.signOut();
    // Still signed in: say so, because the next person may use this phone.
    if (error) {
      setFailed(true);
      return setPending(false);
    }
    router.replace("/teacher/login");
    router.refresh();
  }

  return (
    <>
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
    {failed && <OfflineToast onDone={() => setFailed(false)} />}
    </>
  );
}
