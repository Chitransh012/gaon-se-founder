"use client";

import { KeyRound, LoaderCircle, RotateCw } from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { authErrorKey } from "@/lib/auth-errors";
import { browserBackend } from "@/lib/backend/browser";
import { useHydrated } from "@/lib/use-hydrated";
import { completeTeacherSetup } from "@/lib/teacher-actions";
import { cleanCode, sendCode, useResendCooldown, verifyEmailCode } from "./codes";
import { FormAlert } from "./form-alert";
import { SCHOOL_KEY } from "./signup-form";

/**
 * Step 2 of sign-up: enter the 6-digit code, then the teacher profile is created and the
 * teacher's classes open. `verified` = the email is already confirmed (only setup is left).
 */
export function VerifyForm({ email, verified }: { email: string; verified: boolean }) {
  const t = useTranslations("teacherAuth");
  const te = useTranslations("authErrors");
  const hydrated = useHydrated();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [finishing, setFinishing] = useState(verified);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(verified); // the code was right: only setup is left
  const { left, refresh } = useResendCooldown("email-verification");
  const started = useRef(false);

  const finish = useCallback(async () => {
    setFinishing(true);
    setError(null);
    // Redirects to /teacher/rooms on success; returns only on failure.
    let result;
    try {
      result = await completeTeacherSetup(sessionStorage.getItem(SCHOOL_KEY));
    } catch (e) {
      unstable_rethrow(e);
      // No internet or a server problem. The school's name stays in this tab for the next try.
      setError(te(e instanceof TypeError || !navigator.onLine ? "offline" : "generic"));
      return setFinishing(false);
    }
    if (result.reason === "signedOut") {
      router.replace("/teacher/login");
      return;
    }
    sessionStorage.removeItem(SCHOOL_KEY);
    setError(t("setupFailed"));
    setFinishing(false);
  }, [router, t, te]);

  // Already verified (came back later, or on another device): just finish setup.
  useEffect(() => {
    if (verified && !started.current) {
      started.current = true;
      void finish();
    }
  }, [verified, finish]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length !== 6) return setError(te("codeWrong"));
    setPending(true);
    setError(null);
    setNote(null);
    try {
      await verifyEmailCode(email, code);
    } catch (e) {
      const { key, seconds } = authErrorKey(e);
      setError(te(key, { seconds }));
      setPending(false);
      return;
    }
    setDone(true);
    await finish();
    setPending(false);
  }

  async function onResend() {
    setError(null);
    setNote(null);
    setSending(true);
    try {
      await sendCode(email, "email-verification");
      setNote(t("codeSent"));
    } catch (e) {
      const { key, seconds } = authErrorKey(e);
      setError(te(key, { seconds }));
    }
    refresh();
    setSending(false);
  }

  async function onChangeEmail() {
    const { error } = await browserBackend().auth.signOut();
    if (error) return setError(te(authErrorKey(error).key, { seconds: 60 }));
    router.replace("/teacher/signup");
    router.refresh();
  }

  if (finishing) {
    return (
      <p role="status" className="flex items-center justify-center gap-3 py-6 text-text-muted">
        <LoaderCircle className="size-6 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {t("finishing")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {error && <FormAlert>{error}</FormAlert>}
      {note && <FormAlert tone="success">{note}</FormAlert>}
      {done ? (
        <Button variant="primary" size="lg" className="w-full" onClick={() => void finish()} icon={<RotateCw className="size-5" aria-hidden="true" />}>
          {t("tryAgain")}
        </Button>
      ) : (
        <>
          <form method="post" onSubmit={onSubmit} className="flex flex-col gap-5">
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
            <Button type="submit" disabled={!hydrated} variant="primary" size="lg" className="w-full" loading={pending} loadingLabel={t("verifying")}>
              {t("verifyButton")}
            </Button>
          </form>
          <Button variant="secondary" className="w-full" disabled={left > 0} loading={sending} loadingLabel={t("sendingCode")} onClick={() => void onResend()}>
            {left > 0 ? t("resendIn", { seconds: left }) : t("resend")}
          </Button>
          <p className="text-sm text-text-subtle">{t("verifyEmailNote")}</p>
          <Button variant="ghost" className="self-center" onClick={() => void onChangeEmail()}>
            {t("changeEmail")}
          </Button>
        </>
      )}
    </div>
  );
}
