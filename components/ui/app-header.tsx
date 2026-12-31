import { Bell, Copy } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

/** Logo mark + bilingual wordmark. The 520px PNG is served resized by next/image. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* Crop to the staircase mark: the PNG also contains the wordmark. */}
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
        <Image
          src="/brand/logo.png"
          alt={compact ? "Gaon Se Founder" : ""}
          width={58}
          height={60}
          className="absolute -top-[3px] -left-[9px] max-w-none"
          priority
        />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-gradient-brand text-base font-bold tracking-wide">
            GAON SE FOUNDER
          </span>
          <span lang="hi" className="text-sm font-semibold text-teal">
            गांव से फाउंडर
          </span>
        </span>
      )}
    </span>
  );
}

/** "हिं / EN" switch. Visual for now; wired up when i18n is added. */
export function LanguageToggle({ active = "en" }: { active?: "hi" | "en" }) {
  return (
    <div
      role="group"
      aria-label="Language / भाषा"
      className="flex h-tap items-center rounded-control border border-teal/50 p-1"
    >
      {(["hi", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          aria-pressed={active === lang}
          lang={lang}
          className={cn(
            "h-full min-w-11 cursor-pointer rounded-lg px-2 text-sm font-semibold",
            active === lang ? "bg-info-tint text-info" : "text-text-muted hover:text-text",
          )}
        >
          {lang === "hi" ? "हिं" : "EN"}
        </button>
      ))}
    </div>
  );
}

const avatarColours = ["bg-coral/25 text-coral-soft", "bg-teal/20 text-teal", "bg-violet/25 text-violet", "bg-amber/20 text-amber", "bg-pink/20 text-pink"];

/** Initials avatar: no image download, a stable colour per name. */
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const colour = avatarColours[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % avatarColours.length];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold",
        size === "md" ? "size-10 text-base" : "size-12 text-lg",
        colour,
      )}
    >
      {name.trim()[0]?.toUpperCase()}
    </span>
  );
}

/** Amber room-code pill with a copy button. */
export function RoomCode({ code }: { code: string }) {
  return (
    <div className="flex items-center gap-1 rounded-control border border-amber/70 bg-warning-tint pl-3">
      <span className="flex flex-col py-1 leading-tight">
        <span className="font-bold tracking-wider text-amber tabular-nums">ROOM CODE: {code}</span>
        <span className="text-xs text-text-muted">
          Write on board / <span lang="hi">बोर्ड पर लिखें</span>
        </span>
      </span>
      <IconButton label={`Copy room code ${code}`} className="text-amber">
        <Copy className="size-5" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

/** Sticky 64px header. Pass the right-hand side for the page (teacher or student). */
export function AppHeader({ children, center }: { children?: ReactNode; center?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        {center && <div className="hidden flex-1 items-center justify-center gap-3 lg:flex">{center}</div>}
        <div className="ml-auto flex items-center gap-2">{children}</div>
      </div>
    </header>
  );
}

/** Teacher header right side: language, bell, teacher chip. */
export function TeacherHeaderActions({ name }: { name: string }) {
  return (
    <>
      <LanguageToggle />
      <IconButton label="Notifications">
        <Bell className="size-5" aria-hidden="true" />
      </IconButton>
      <span className="hidden items-center gap-2 rounded-control border border-violet/50 py-1 pr-3 pl-1 sm:flex">
        <Avatar name={name} />
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">{name}</span>
          <span className="text-xs text-text-muted">Teacher</span>
        </span>
      </span>
    </>
  );
}
