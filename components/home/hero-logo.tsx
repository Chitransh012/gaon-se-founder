"use client";

import { domAnimation, LazyMotion, useInView, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useRef } from "react";

// The diamond, then the arrow, traced on the 520 x 541 logo.
const SHINE: [number, number][] = [
  [255.5, 25], [284.5, 68], [255.5, 112], [226.5, 68], [255.5, 25],
  [334, 54], [340, 65], [338, 103], [325, 96.5], [301, 130], [297.5, 120], [285.5, 113], [304, 85], [300, 82], [295.5, 73], [334, 54], [255.5, 25],
];
const shape = `polygon(${SHINE.map(([x, y]) => `${((x / 520) * 100).toFixed(2)}% ${((y / 541) * 100).toFixed(2)}%`).join(",")})`;
const forever = { repeat: Infinity, ease: "easeInOut" } as const;

/**
 * The big logo on the home page: it floats slowly, a glow breathes behind it, and light passes over
 * the diamond and the arrow. Only `transform` and `opacity` change, so the phone's graphics chip does
 * the work. It stops while it is off the screen, and never starts if the phone asks for less motion.
 */
export function HeroLogo() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  const still = useReducedMotion();
  const moving = seen && !still;
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Decorative: the same logo is already named in the header. */}
      <div ref={box} aria-hidden="true" className="relative isolate">
        <m.div
          className="absolute -inset-x-[4%] -inset-y-[6%] -z-10 opacity-60"
          // A plain gradient that fades out: a blur filter would be slow on cheap phones.
          style={{ background: "radial-gradient(closest-side, rgb(129 140 248 / .38), rgb(192 132 252 / .16) 55%, transparent)" }}
          animate={moving ? { opacity: [0.6, 1, 0.6], transform: ["scale(0.95)", "scale(1.04)", "scale(0.95)"] } : { opacity: 0.6, transform: "scale(0.95)" }}
          transition={moving ? { ...forever, duration: 5 } : { duration: 0 }}
        />
        <m.div
          animate={{ transform: moving ? ["translateY(0px)", "translateY(-10px)", "translateY(0px)"] : "translateY(0px)" }}
          transition={moving ? { ...forever, duration: 6 } : { duration: 0 }}
        >
          <Image src="/brand/logo-clean.png" alt="" width={520} height={541} sizes="(min-width: 1024px) 384px, 320px" className="h-auto w-full" priority />
          {moving && (
            <div data-shine className="absolute inset-0 overflow-hidden" style={{ clipPath: shape }}>
              <m.div
                className="absolute top-0 left-[28%] h-[28%] w-[12%]"
                style={{ background: "linear-gradient(100deg, transparent 15%, rgb(255 255 255 / .6) 50%, transparent 85%)" }}
                initial={{ transform: "translateX(0%)" }}
                animate={{ transform: "translateX(340%)" }}
                transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 3.4, delay: 1 }}
              />
            </div>
          )}
        </m.div>
      </div>
    </LazyMotion>
  );
}
