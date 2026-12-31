// Turns a backend auth error into one friendly, translated message key (messages: authErrors.*).
// Match on error.code, never on the English message.

export type AuthErrorKey =
  | "wrongPassword"
  | "emailTaken"
  | "passwordShort"
  | "emailInvalid"
  | "codeWrong"
  | "codeExpired"
  | "tooManyTries"
  | "rateLimited"
  | "offline"
  | "generic";

interface AuthErrorLike {
  code?: string;
  status?: number;
  retryAfter?: number;
  message?: string;
}

export function authErrorKey(error: unknown): { key: AuthErrorKey; seconds: number } {
  const e = (error ?? {}) as AuthErrorLike;
  const code = (e.code ?? "").toUpperCase();
  const seconds = Math.max(1, Math.ceil(e.retryAfter ?? 60));
  if (e.status === 0) return { key: "offline", seconds };
  if (e.status === 429 || code === "OVER_REQUEST_RATE_LIMIT") return { key: "rateLimited", seconds };
  const map: Record<string, AuthErrorKey> = {
    INVALID_EMAIL_OR_PASSWORD: "wrongPassword",
    INVALID_PASSWORD: "wrongPassword",
    USER_ALREADY_EXISTS: "emailTaken",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "emailTaken",
    PASSWORD_TOO_SHORT: "passwordShort",
    PASSWORD_TOO_LONG: "passwordShort",
    INVALID_EMAIL: "emailInvalid",
    INVALID_OTP: "codeWrong",
    OTP_EXPIRED: "codeExpired",
    TOO_MANY_ATTEMPTS: "tooManyTries",
  };
  return { key: map[code] ?? "generic", seconds };
}

/** Wait (seconds) between code emails: the backend sends at most one per address per minute. */
export const RESEND_WAIT_SECONDS = 60;
