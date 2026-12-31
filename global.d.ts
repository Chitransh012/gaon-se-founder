// Type-checks every translation key against messages/en.json, so a typo in
// t("...") or a key missing from the English file fails the build.
import type messages from "./messages/en.json";
import type { Locale } from "./i18n/config";

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
