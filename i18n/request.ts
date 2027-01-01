// next-intl reads this on every request to pick the language and messages.
// No language in the URL: the choice lives in a cookie (see i18n/actions.ts).
import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "./config";

/** Cookie first; else the browser's first language if it is Hindi or English. */
async function resolveLocale(): Promise<Locale> {
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;

  const accept = (await headers()).get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const lang = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (isLocale(lang)) return lang;
  }
  return defaultLocale;
}

export default getRequestConfig(async ({ locale: asked }) => {
  // `asked`: getTranslations({ locale }) wants one particular language, whatever the reader uses.
  const locale = isLocale(asked) ? asked : await resolveLocale();
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: "Asia/Kolkata",
  };
});
