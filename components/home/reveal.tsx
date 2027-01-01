"use client";

import { domAnimation, LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

const look = {
  hidden: { opacity: 0, y: 28, transition: { duration: 0 } },
  shown: (order: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as const, delay: order * 0.1 } }),
};

/**
 * Fades and slides its content in, once, when the reader scrolls to it. `order`: its place in a row
 * of cards; each waits a moment for the one before.
 * The page arrives with everything visible. Content is hidden only when JavaScript runs, it is still
 * below the screen and the phone doesn't ask for less motion: on a slow connection nothing is missing.
 */
export function Reveal({ as = "div", order = 0, className, children }: { as?: "div" | "li"; order?: number; className?: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const below = box.current && box.current.getBoundingClientRect().top > window.innerHeight;
      if (below && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setWaiting(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const props = {
    className,
    custom: order,
    variants: look,
    initial: false,
    animate: waiting ? "hidden" : "shown",
    whileInView: "shown",
    viewport: { once: true, amount: 0.2 },
  } as const;
  return (
    <LazyMotion features={domAnimation} strict>
      {as === "li" ? <m.li ref={box as React.RefObject<HTMLLIElement>} {...props}>{children}</m.li> : <m.div ref={box as React.RefObject<HTMLDivElement>} {...props}>{children}</m.div>}
    </LazyMotion>
  );
}
