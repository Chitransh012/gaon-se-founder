import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LanguageToggle, Logo } from "@/components/ui/app-header";

/**
 * Sign-in style page (DESIGN.md "Sign-in pages"): a centred rounded-sheet card,
 * full width on phones, logo on top, language toggle top-right.
 */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main id="main" className="flex min-h-dvh items-start justify-center sm:items-center sm:p-6">
      <div className="flex w-full max-w-md flex-col gap-6 bg-surface px-4 py-6 sm:rounded-sheet sm:border sm:border-border sm:p-8 sm:shadow-card">
        <div className="flex items-start justify-between gap-3">
          <Logo />
          <LanguageToggle />
        </div>
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-text-muted">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="flex flex-col items-center gap-2 text-center">{footer}</div>}
      </div>
    </main>
  );
}

/** Small note that a page is a placeholder for a later step. */
export function PlaceholderNote() {
  const t = useTranslations("common");
  return (
    <p className="flex items-start gap-2 rounded-control border border-border bg-surface-2 px-3 py-2 text-sm text-text-subtle">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {t("placeholderNote")}
    </p>
  );
}
