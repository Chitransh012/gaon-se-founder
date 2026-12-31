import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface NavItem {
  label: ReactNode;
  icon: ReactNode;
  href: string;
  active?: boolean;
}

/** A bottom-nav item that does something (e.g. sign out) instead of opening a page. */
export interface NavAction {
  label: ReactNode;
  icon: ReactNode;
  action: () => Promise<void>;
}

/** Section tabs (teacher dashboard). 48px items; active = teal text + underline. */
export function Tabs({ items, label }: { items: NavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="border-b border-border">
      <ul className="flex flex-wrap gap-x-1">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "flex min-h-tap items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors",
                item.active
                  ? "border-teal text-teal"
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
        <a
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
          {o.icon}
          {o.label}
        </a>
      ))}
    </nav>
  );
}

const bottomNavItem =
  "flex min-h-16 flex-col items-center justify-center gap-1 border-t-2 px-1 text-center text-xs font-semibold";

/**
 * Student bottom navigation for phones: max 4 items, icon + bilingual label,
 * respects the bottom safe area. Set `fixed` on real pages.
 */
export function BottomNav({ items, label, fixed = true }: { items: (NavItem | NavAction)[]; label: string; fixed?: boolean }) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]",
        fixed && "fixed inset-x-0 bottom-0 z-30 md:hidden",
      )}
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) =>
          "action" in item ? (
            <li key="action">
              <form action={item.action}>
                <button type="submit" className={cn(bottomNavItem, "w-full cursor-pointer border-transparent text-text-muted")}>
                  {item.icon}
                  {item.label}
                </button>
              </form>
            </li>
          ) : (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(bottomNavItem, item.active ? "border-teal text-teal" : "border-transparent text-text-muted")}
              >
                {item.icon}
                {item.label}
              </a>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
