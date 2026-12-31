"use client";

// Emailed 6-digit codes (the backend's email-OTP plugin). The SDK has no named method for
// these routes, so they go through auth.$fetch, which sends the publishable key and session
// like every other SDK call and throws an AuthError (with .code, .status, .retryAfter) on failure.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { RESEND_WAIT_SECONDS } from "@/lib/auth-errors";
import { browserBackend } from "@/lib/backend/browser";

export type CodePurpose = "email-verification" | "forget-password";

const sentAtKey = (purpose: CodePurpose) => `gsf.codeSentAt.${purpose}`;

/** Ask the backend to email a code. Always "succeeds" for an unknown address (no account leak). */
export async function sendCode(email: string, purpose: CodePurpose) {
  const auth = browserBackend().auth;
  if (purpose === "forget-password") {
    await auth.$fetch("/forget-password/email-otp", { method: "POST", body: { email } });
  } else {
    await auth.$fetch("/email-otp/send-verification-otp", { method: "POST", body: { email, type: purpose } });
  }
  sessionStorage.setItem(sentAtKey(purpose), String(Date.now()));
}

/** Mark the email verified with the code. */
export async function verifyEmailCode(email: string, otp: string) {
  await browserBackend().auth.$fetch("/email-otp/verify-email", { method: "POST", body: { email, otp } });
}

/** Set a new password with the code from the reset email. */
export async function resetPasswordWithCode(email: string, otp: string, password: string) {
  await browserBackend().auth.$fetch("/email-otp/reset-password", { method: "POST", body: { email, otp, password } });
}

/**
 * Seconds left before another code may be sent. The backend sends at most one code email per
 * address per minute (a second one is silently skipped), so the button waits the same minute.
 */
export function useResendCooldown(purpose: CodePurpose) {
  const [left, setLeft] = useState(0);
  const refresh = useCallback(() => {
    const sentAt = Number(sessionStorage.getItem(sentAtKey(purpose)) ?? 0);
    setLeft(Math.max(0, RESEND_WAIT_SECONDS - Math.floor((Date.now() - sentAt) / 1000)));
  }, [purpose]);
  useEffect(() => {
    const first = setTimeout(refresh, 0); // read sessionStorage once mounted, then every second
    const timer = setInterval(refresh, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh]);
  return { left, refresh };
}

/** Only 6 digits, whatever was typed or pasted ("123 456" -> "123456"). */
export const cleanCode = (value: string) => value.replace(/\D/g, "").slice(0, 6);

/**
 * False during the server render and until this page's JavaScript has started, true after.
 * Submit buttons stay disabled until then: a tap before that would make the browser send the
 * form by itself, without our code.
 */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}
