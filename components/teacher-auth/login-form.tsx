"use client";

import { ArrowRight, Mail } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { authErrorKey } from "@/lib/auth-errors";
import { browserBackend } from "@/lib/backend/browser";
import { useHydrated } from "@/lib/use-hydrated";
import { sendCode } from "./codes";
import { FormAlert } from "./form-alert";

export function LoginForm() {
  const t = useTranslations("teacherAuth");
  const te = useTranslations("authErrors");
  const hydrated = useHydrated();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setPending(true);
    setError(null);

    const { data, error } = await browserBackend().auth.signIn.email({ email, password });
    if (error) {
      const { key, seconds } = authErrorKey(error);
      setError(te(key, { seconds }));
      setPending(false);
      return;
    }
    if (!data?.session?.user.emailVerified) {
      // Signed in, but the email was never confirmed: send a code and ask for it.
      await sendCode(email, "email-verification").catch(() => undefined);
      router.replace("/teacher/verify");
      return;
    }
    router.replace("/teacher/rooms");
    router.refresh();
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5">
      {error && <FormAlert>{error}</FormAlert>}
      <TextField
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        autoComplete="email"
        inputMode="email"
        required
        icon={<Mail className="size-5" aria-hidden="true" />}
      />
      <PasswordField
        name="password"
        label={t("password")}
        autoComplete="current-password"
        required
        trailingLabel={
          <CalmLink href="/teacher/forgot-password" className="inline-flex min-h-tap items-center text-sm text-violet hover:underline">
            {t("forgot")}
          </CalmLink>
        }
      />
      <Button type="submit" disabled={!hydrated} variant="primary" size="lg" className="w-full" loading={pending} loadingLabel={t("signingIn")}>
        {t("signIn")}
        <ArrowRight className="size-5" aria-hidden="true" />
      </Button>
    </form>
  );
}
