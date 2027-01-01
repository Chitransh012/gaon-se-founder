"use client";

// The moving parts of the map. Only `transform` and `opacity` change, so the phone's graphics chip
// does the work. Everything rests while it is off the screen, and never starts if the phone asks
// for less motion.
import { domAnimation, LazyMotion, useInView, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const forever = { repeat: Infinity, ease: "easeInOut" } as const;

/** The stop where the student is now: a breathing glow behind it, and the scene floats a little. */
export function CurrentScene({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  const still = useReducedMotion();
  const moving = seen && !still;
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={box} data-moving={moving} className="relative isolate">
        <m.div
          aria-hidden="true"
          className="absolute -inset-x-[14%] -inset-y-[16%] -z-10"
          style={{ background: "radial-gradient(closest-side, rgb(255 107 74 / .5), rgb(217 70 239 / .28) 50%, transparent)" }}
          animate={moving ? { opacity: [0.6, 1, 0.6], transform: ["scale(0.94)", "scale(1.06)", "scale(0.94)"] } : { opacity: 0.85, transform: "scale(1)" }}
          transition={moving ? { ...forever, duration: 3.2 } : { duration: 0 }}
        />
        <m.div animate={{ transform: moving ? ["translateY(0px)", "translateY(-5px)", "translateY(0px)"] : "translateY(0px)" }} transition={moving ? { ...forever, duration: 4 } : { duration: 0 }}>
          {children}
        </m.div>
      </div>
    </LazyMotion>
  );
}

/** A small light that travels along the last piece of the path, to the stop where the student is. */
export function TravellingLight({ points, className, style }: { points: { x: number; y: number }[]; className: string; style: CSSProperties }) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  const still = useReducedMotion();
  const toLeft = points[points.length - 1].x < 0;
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={box} aria-hidden="true" className={className} style={style}>
        {seen && !still && (
          // As big as the box, so a shift in % follows the path at every screen size.
          <m.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ transform: points.map((p) => `translate(${p.x}%, ${p.y}%)`), opacity: points.map((_, i) => (i === 0 || i === points.length - 1 ? 0 : 1)) }}
            transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.4 }}
          >
            <span className={cn("absolute bottom-0 size-7 translate-y-1/2", toLeft ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2")} style={{ background: "radial-gradient(closest-side, #fff 22%, rgb(253 233 174 / .75) 38%, transparent)" }} />
          </m.div>
        )}
      </div>
    </LazyMotion>
  );
}

/** Opens the map at the student's stop: the start is at the bottom of a tall page. */
export function ScrollToStop({ id }: { id: string }) {
  useEffect(() => {
    // Not when coming back to a place on the page, or to a link like #finish.
    if (window.location.hash || window.scrollY > 0) return;
    document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [id]);
  return null;
}
