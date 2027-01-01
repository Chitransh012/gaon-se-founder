import type { ReactNode } from "react";

/**
 * Holds the Next button under a long card. On phones it stays just above the bottom navigation
 * (4 rem and a line tall; --bottom-nav says so where there is none) while the card scrolls behind it, so nobody has to look for it.
 */
export function NextBar({ children }: { children: ReactNode }) {
  return (
    <div className="max-md:sticky max-md:bottom-[calc(var(--bottom-nav,4rem)+env(safe-area-inset-bottom))] max-md:z-20 max-md:-mx-4 max-md:-mb-3 max-md:bg-bg max-md:px-4 max-md:py-3 max-md:before:pointer-events-none max-md:before:absolute max-md:before:inset-x-0 max-md:before:bottom-full max-md:before:h-6 max-md:before:bg-linear-to-t max-md:before:from-bg max-md:before:to-transparent sm:max-md:-mx-6 sm:max-md:px-6">
      {children}
    </div>
  );
}
