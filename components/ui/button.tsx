import { LoaderCircle } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import { useTranslations } from "next-intl";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { LinkIcon } from "@/components/states/pending";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "teal" | "warning" | "danger" | "ghost";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out " +
  "active:scale-[0.98] cursor-pointer select-none " +
  "disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

const variants: Record<ButtonVariant, string> = {
  // The one main action per screen. Dark ink text: 6.7:1 on the gradient.
  primary: "bg-gradient-cta text-ink shadow-glow-cta hover:brightness-110",
  secondary: "border border-border-strong text-text hover:bg-surface-3",
  teal: "bg-info-tint text-info border border-teal/40 hover:border-teal",
  warning: "border border-warning/70 text-warning hover:bg-warning-tint",
  danger: "bg-danger-tint text-danger border border-danger-solid/40 hover:border-danger-solid",
  ghost: "text-text-muted hover:bg-surface-3 hover:text-text",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-tap px-4 text-base", // 48px
  lg: "min-h-14 px-6 text-lg", // 56px
};

export function buttonClasses(
  variant: ButtonVariant = "secondary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  loadingLabel,
  icon,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingLabel?: ReactNode;
  icon?: ReactNode;
}) {
  const t = useTranslations("ui");
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {loading ? (loadingLabel ?? t("pleaseWait")) : children}
    </button>
  );
}

/** A link that looks like a Button (same variants and 48px+ height). A spinner takes the icon's place while the page is on its way. */
export function ButtonLink({
  href,
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}) {
  return (
    <CalmLink href={href} className={buttonClasses(variant, size, className)} {...props}>
      <LinkIcon>{icon}</LinkIcon>
      {children}
    </CalmLink>
  );
}

/** 48x48 icon-only button. `label` becomes its accessible name. */
export function IconButton({
  label,
  className,
  children,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-tap items-center justify-center rounded-control text-text-muted " +
          "cursor-pointer transition-colors duration-150 hover:bg-surface-3 hover:text-text",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
