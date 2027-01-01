"use client";

import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { Button } from "@/components/ui/button";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { authErrorKey } from "@/lib/auth-errors";
import { browserBackend } from "@/lib/backend/browser";
import { useHydrated } from "@/lib/use-hydrated";

/** The demo teacher's login, to read or copy, and one button that signs in with it. */
export function DemoLogin({ email, password }: { email: string; password: string }) {
  const t = useTranslations("demo");
  const ta = useTranslations("teacherAuth");
  const te = useTranslations("authErrors");
  const router = useRouter();
  const hydrated = useHydrated();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setPending(true);
    setError(null);
    const { error } = await browserBackend().auth.signIn.email({ email, password });
    if (error) {
      const { key, seconds } = authErrorKey(error);
      setError(te(key, { seconds }));
      return setPending(false);
    }
    router.push("/teacher/rooms");
    router.refresh();
  }

  return (
    <>
      <dl className="divide-y divide-border rounded-control border border-border bg-surface-2">
        {([["email", email, "copyEmail"], ["password", password, "copyPassword"]] as const).map(([key, value, copy]) => (
          <div key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 py-1 pr-1 pl-3">
            <dt className="text-sm text-text-muted">{t(key)}</dt>
            <dd className="font-semibold wrap-anywhere select-all" translate="no">{value}</dd>
            <dd className="col-start-2 row-span-2 row-start-1"><CopyCodeButton code={value} label={t(copy)} className="text-amber" /></dd>
          </div>
        ))}
      </dl>
      {error && <FormAlert>{error}</FormAlert>}
      <Button size="lg" onClick={() => void signIn()} disabled={!hydrated} loading={pending} loadingLabel={ta("signingIn")} icon={<LogIn className="size-5" aria-hidden="true" />} className="mt-auto w-full">
        {t("signIn")}
      </Button>
    </>
  );
}
