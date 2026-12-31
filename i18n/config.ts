// Languages the app supports. Hindi first: most students read Hindi best.
export const locales = ["hi", "en"] as const;
export type Locale = (typeof locales)[number];

/** Used when there is no cookie and the browser doesn't ask for Hindi or English. */
export const defaultLocale: Locale = "hi";

/** The cookie that remembers the student's or teacher's choice (1 year). */
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
