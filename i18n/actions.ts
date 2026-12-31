"use server";

// Saves the language choice in a cookie. Called by the हिं / EN toggle, which
// is a plain form, so it works even before JavaScript has loaded.
import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from "./config";

export async function setLocale(formData: FormData): Promise<void> {
  const locale = formData.get("locale");
  if (!isLocale(locale)) return; // ignore anything that isn't "hi" or "en"
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  // Setting a cookie in a server action re-renders the current page in the new language.
}
