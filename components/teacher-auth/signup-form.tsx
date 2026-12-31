"use client";

import { Mail, School, UserRound } from "lucide-react";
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

/** Kept in this browser tab until the email is verified, then saved in teacher_profiles. */
export const SCHOOL_KEY = "gsf.teacherSchool";

export function SignupForm() {
  const t = useTranslations("teacherAuth");
  const te = useTranslations("authErrors");
  const hydrated = useHydrated();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const school = String(form.get("school") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setPending(true);
    setError(null);

    // Creates the account and signs in. Until the code is entered, the account can't open
    // any teacher page and the database refuses it a teacher profile.
    const { error } = await browserBackend().auth.signUp.email({ email, password, name });
    if (error) {
      const { key, seconds } = authErrorKey(error);
      setError(te(key, { seconds }));
      setPending(false);
      return;
    }
    sessionStorage.setItem(SCHOOL_KEY, school);
    // If this fails (e.g. a rate limit), the verify page offers "Resend code".
    await sendCode(email, "email-verification").catch(() => undefined);
    router.replace("/teacher/verify");
  }

  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5">
      {error && <FormAlert>{error}</FormAlert>}
      <TextField
        name="name"
        label={t("fullName")}
        placeholder={t("fullNamePlaceholder")}
        autoComplete="name"
        maxLength={80}
        required
        icon={<UserRound className="size-5" aria-hidden="true" />}
      />
      <TextField
        name="school"
        label={t("school")}
        placeholder={t("schoolPlaceholder")}
        autoComplete="organization"
        maxLength={120}
        required
        icon={<School className="size-5" aria-hidden="true" />}
      />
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
        helper={t("passwordHelp")}
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      <Button type="submit" disabled={!hydrated} variant="primary" size="lg" className="w-full" loading={pending} loadingLabel={t("creatingAccount")}>
        {t("createAccount")}
      </Button>
    </form>
  );
}
