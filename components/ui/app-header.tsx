import Image from "next/image";
import { CalmLink } from "@/components/states/calm-link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { setLocale } from "@/i18n/actions";
import { ActionForm, FormLabel } from "@/components/states/pending";
import { cn } from "@/lib/cn";
import { CopyCodeButton } from "./copy-button";

/** Logo mark + bilingual wordmark, linking home. The PNG is served resized by next/image. */
export function Logo({ compact = false, shortOnPhone = false, href = "/" }: { compact?: boolean; shortOnPhone?: boolean; href?: string }) {
  const t = useTranslations("brand");
  return (
    <CalmLink href={href} className="flex min-h-tap items-center gap-2.5 rounded-control">
      {/* Crop to the staircase mark: the PNG also contains the wordmark. */}
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
        <Image
          src="/brand/logo-clean.png"
          alt={compact ? t("logoAlt") : ""}
          width={58}
          height={60}
          className="absolute -top-[3px] -left-[9px] max-w-none"
          priority
        />
      </span>
      {!compact && (
        <span className={cn("flex flex-col leading-tight", shortOnPhone && "max-sm:sr-only")}>
          <span className="text-gradient-brand text-sm font-bold tracking-wide whitespace-nowrap sm:text-base">
            {t("wordmark")}
          </span>
          <span lang="hi" className="text-sm font-semibold text-teal">
            {t("wordmarkHi")}
          </span>
        </span>
      )}
    </CalmLink>
  );
}

/**
 * हिं / EN switch: a form for a server action that saves the choice in a cookie.
 */
export function LanguageToggle() {
  const t = useTranslations("language");
  const current = useLocale();
  return (
    <ActionForm
      action={setLocale}
      role="group"
      aria-label={t("label")}
      className="flex h-tap items-center rounded-control border border-teal/50 p-1"
    >
      {(["hi", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="submit"
          name="locale"
          value={lang}
          aria-pressed={current === lang}
          // Starts with what is on the button, for people who speak to their phone.
          aria-label={`${t(lang)}: ${lang === "hi" ? t("switchToHi") : t("switchToEn")}`}
          lang={lang}
          className={cn(
            "h-full min-w-11 cursor-pointer rounded-lg px-2 text-sm font-semibold",
            current === lang ? "bg-info-tint text-info" : "text-text-muted hover:text-text",
          )}
        >
          <FormLabel name="locale" value={lang}>{t(lang)}</FormLabel>
        </button>
      ))}
    </ActionForm>
  );
}

const avatarColours = [
  "bg-coral/25 text-coral-soft",
  "bg-teal/20 text-teal",
  "bg-violet/25 text-violet",
  "bg-amber/20 text-amber",
  "bg-pink/20 text-pink",
];

/** Initials avatar: no image download, a stable colour per name. */
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const colour =
    avatarColours[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % avatarColours.length];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold",
        size === "md" ? "size-10 text-base" : "size-12 text-lg",
        colour,
      )}
    >
      {[...name.trim()][0]?.toUpperCase()}
    </span>
  );
}

/** Amber room-code pill with a copy button. */
export function RoomCode({ code }: { code: string }) {
  const t = useTranslations("ui");
  return (
    <div className="flex items-center gap-1 rounded-control border border-amber/70 bg-warning-tint pl-3">
      <span className="flex flex-col py-1 leading-tight">
        <span className="font-bold tracking-wider text-amber tabular-nums">{t("roomCode", { code })}</span>
        <span className="text-xs text-text-muted">{t("writeOnBoard")}</span>
      </span>
      <CopyCodeButton code={code} className="text-amber" />
    </div>
  );
}

/** Sticky 64px header. Pass the right-hand side for the page. */
export function AppHeader({
  children,
  center,
  logoHref,
  shortLogoOnPhone,
}: {
  children?: ReactNode;
  center?: ReactNode;
  logoHref?: string;
  /** Phones: only the logo picture, when the right side has many buttons. */
  shortLogoOnPhone?: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Logo href={logoHref} shortOnPhone={shortLogoOnPhone} />
        {center && (
          <div className="hidden flex-1 items-center justify-center gap-3 lg:flex">{center}</div>
        )}
        <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">{children}</div>
      </div>
    </header>
  );
}

/** Teacher header right side: language, teacher chip, then `children` (e.g. sign out). */
export function TeacherHeaderActions({ name, children }: { name: string; children?: ReactNode }) {
  const t = useTranslations("ui");
  return (
    <>
      <LanguageToggle />
      <span className="hidden items-center gap-2 rounded-control border border-violet/50 py-1 pr-3 pl-1 sm:flex">
        <Avatar name={name} />
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">{name}</span>
          <span className="text-xs text-text-muted">{t("teacher")}</span>
        </span>
      </span>
      {children}
    </>
  );
}
