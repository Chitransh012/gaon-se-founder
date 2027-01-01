import { Lock } from "lucide-react";
import { CalmLink } from "@/components/states/calm-link";
import type { ReactNode } from "react";
import { ActionForm, FormIcon, LinkIcon } from "@/components/states/pending";
import { cn } from "@/lib/cn";

export interface NavItem {
  label: ReactNode;
  icon: ReactNode;
  href: string;
  active?: boolean;
  /** Bottom bar: a small lock on the icon. Say "locked" in the label too, for screen readers. */
  locked?: boolean;
  /** Opens it without loading a page; `href` still works in a new tab. */
  onSelect?: () => void;
}

/** A bottom-nav item that does something (e.g. sign out) instead of opening a page. */
export interface NavAction {
  label: ReactNode;
  icon: ReactNode;
  action: () => Promise<void>;
}

/**
 * Section tabs (teacher dashboard). Active = teal text + underline. Phones: one row of equal
 * tabs, icon above the label; from `md` icon and label side by side.
 */
export function Tabs({ items, label }: { items: NavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="border-b border-border">
      <ul className="grid auto-cols-fr grid-flow-col md:flex md:flex-wrap md:gap-x-1">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              onClick={item.onSelect && ((e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab or window
                e.preventDefault();
                item.onSelect?.();
              })}
              className={cn(
                "flex h-full min-h-tap flex-col items-center gap-1 border-b-2 px-0.5 py-2 text-center text-xs font-semibold transition-colors",
                "md:flex-row md:gap-2 md:rounded-t-control md:px-3 md:text-left md:text-sm",
                item.active
                  ? "border-teal bg-linear-to-t from-teal/15 to-transparent text-teal"
                  : "border-transparent text-text-muted hover:text-text",
              )}
            >
              {item.icon}
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Two-option switch, e.g. Teacher Login / Student Join on the sign-in card. */
export function Segmented({
  options,
  label,
}: {
  options: { label: ReactNode; icon?: ReactNode; active?: boolean; href: string }[];
  label: string;
}) {
  return (
    <nav aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-control border border-border bg-input p-1">
      {options.map((o) => (
        <CalmLink
          key={o.href}
          href={o.href}
          aria-current={o.active ? "page" : undefined}
          className={cn(
            "flex min-h-tap items-center justify-center gap-2 rounded-lg px-2 text-center text-sm font-semibold",
            o.active
              ? "border border-teal/60 bg-info-tint text-info"
              : "text-text-muted hover:bg-surface-3 hover:text-text",
          )}
        >
          <LinkIcon>{o.icon}</LinkIcon>
          {o.label}
        </CalmLink>
      ))}
    </nav>
  );
}

const bottomNavItem =
  "flex min-h-16 flex-col items-center justify-center gap-1 border-t-2 px-1 text-center text-xs font-semibold";

/**
 * Student bottom navigation: max 4 items, icon + bilingual label,
 * respects the bottom safe area. Set `fixed` on real pages.
 */
export function BottomNav({ items, label, fixed = true }: { items: (NavItem | NavAction)[]; label: string; fixed?: boolean }) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]",
        fixed && "fixed inset-x-0 bottom-0 z-30",
      )}
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) =>
          "action" in item ? (
            <li key="action">
              <ActionForm action={item.action}>
                <button type="submit" className={cn(bottomNavItem, "w-full cursor-pointer border-transparent text-text-muted")}>
                  <FormIcon>{item.icon}</FormIcon>
                  {item.label}
                </button>
              </ActionForm>
            </li>
          ) : (
            <li key={item.href}>
              <CalmLink
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(bottomNavItem, item.active ? "border-teal bg-linear-to-b from-teal/15 to-transparent text-teal" : "border-transparent text-text-muted")}
              >
                <span className="relative">
                  <LinkIcon>{item.icon}</LinkIcon>
                  {item.locked && <Lock className="absolute -right-2.5 -bottom-1 size-3.5 rounded-full bg-surface p-px" strokeWidth={3} aria-hidden="true" />}
                </span>
                {item.label}
              </CalmLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
