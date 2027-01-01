"use client";

import { ArrowLeft, KeyRound, Mail, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { authErrorKey } from "@/lib/auth-errors";
import { useHydrated } from "@/lib/use-hydrated";
import { isDemoEmail } from "@/lib/demo/account";
import { cleanCode, resetPasswordWithCode, sendCode, useResendCooldown } from "./codes";
import { FormAlert } from "./form-alert";

/** Forgot password: 1) email -> code sent, 2) code + new password, 3) done. */
export function ForgotForm() {
  const t = useTranslations("teacherAuth");
  const te = useTranslations("authErrors");
  const hydrated = useHydrated();
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sending, setSending] = useState(false);
  const { left, refresh } = useResendCooldown("forget-password");

  const fail = (e: unknown) => {
    const { key, seconds } = authErrorKey(e);
    setError(te(key, { seconds }));
  };

  async function onSendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    // Everybody shares the demo account, and its address can't get mail.
    if (isDemoEmail(typed)) return setError(t("demoNoReset"));
    setPending(true);
    setError(null);
    try {
      await sendCode(typed, "forget-password");
      setEmail(typed);
      setStep("reset");
    } catch (e) {
      fail(e);
    }
    refresh();
    setPending(false);
  }

  async function onReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    if (code.length !== 6) return setError(te("codeWrong"));
    setPending(true);
    setError(null);
    setNote(null);
    try {
      await resetPasswordWithCode(email, code, password);
      setStep("done");
    } catch (e) {
      fail(e);
    }
    setPending(false);
  }

  async function onResend() {
    setError(null);
    setNote(null);
    setSending(true);
    try {
      await sendCode(email, "forget-password");
      setNote(t("codeSent"));
    } catch (e) {
      fail(e);
    }
    refresh();
    setSending(false);
  }

  if (step === "done") {
    return (
      <EmptyState
        icon={<MailCheck className="size-7" aria-hidden="true" />}
        title={t("resetDoneTitle")}
        description={t("resetDoneText")}
        action={<ButtonLink href="/teacher/login" variant="primary">{t("signIn")}</ButtonLink>}
      />
    );
  }

  if (step === "email") {
    return (
      <form method="post" onSubmit={onSendCode} className="flex flex-col gap-5">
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
        <Button type="submit" disabled={!hydrated} variant="primary" size="lg" className="w-full" loading={pending} loadingLabel={t("sendingCode")}>
          {t("sendLink")}
        </Button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Same words whether or not the address has an account. */}
      <FormAlert tone="success">{t("resetCodeSent", { email })}</FormAlert>
      {error && <FormAlert>{error}</FormAlert>}
      {note && <FormAlert tone="success">{note}</FormAlert>}
      <form method="post" onSubmit={onReset} className="flex flex-col gap-5">
        <TextField
          name="code"
          label={t("code")}
          helper={t("codeHelp")}
          value={code}
          onChange={(e) => setCode(cleanCode(e.target.value))}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          autoFocus
          className="text-center text-2xl font-bold tracking-[0.5em] tabular-nums"
          icon={<KeyRound className="size-5" aria-hidden="true" />}
        />
        <PasswordField
          name="password"
          label={t("newPassword")}
          helper={t("passwordHelp")}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
        <Button type="submit" disabled={!hydrated} variant="primary" size="lg" className="w-full" loading={pending} loadingLabel={t("resetting")}>
          {t("resetButton")}
        </Button>
      </form>
      <Button variant="secondary" className="w-full" disabled={left > 0} loading={sending} loadingLabel={t("sendingCode")} onClick={() => void onResend()}>
        {left > 0 ? t("resendIn", { seconds: left }) : t("resend")}
      </Button>
      <p className="text-sm text-text-subtle">{t("verifyEmailNote")}</p>
      <Button variant="ghost" className="self-center" onClick={() => { setStep("email"); setCode(""); setError(null); setNote(null); }} icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
        {t("changeEmail")}
      </Button>
    </div>
  );
}
