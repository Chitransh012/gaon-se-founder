"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fades and slides its content in, once, when the reader scrolls to it. `order`: its place in a row
 * of cards; each waits a moment for the one before. Plain CSS: the home page loads no animation library.
 * The page arrives with everything visible. Content is hidden only when JavaScript runs, it is still
 * below the screen and the phone doesn't ask for less motion: on a slow connection nothing is missing.
 */
export function Reveal({ as: Tag = "div", order = 0, className, children }: { as?: "div" | "li"; order?: number; className?: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [state, setState] = useState<"plain" | "hidden" | "shown">("plain");
  useEffect(() => {
    if (!box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    // The observer measures without making the phone lay out the page again. Its first answer says where the content is now.
    const observer = new IntersectionObserver(([entry]) => {
      const seen = entry.isIntersecting || entry.boundingClientRect.top < 0;
      if (seen) observer.disconnect();
      if (first ? !seen : seen) setState(seen ? "shown" : "hidden");
      first = false;
    }, { rootMargin: "0px 0px -60px" });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag
      ref={box as React.RefObject<HTMLDivElement & HTMLLIElement>}
      data-reveal={state}
      // While hidden it is only see-through: screen readers and the keyboard still find it.
      className={cn(className, state === "hidden" && "translate-y-7 opacity-0", state === "shown" && "reveal")}
      style={state === "shown" ? { animationDelay: `${order * 100}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
