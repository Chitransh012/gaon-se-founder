"use client";

import { useEffect, useState } from "react";

const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A number that walks from `from` to `to`, and on to the new value whenever `to` changes.
 * `every`: milliseconds between steps. `big`: larger steps while it is far away, for rupees.
 * Jumps straight to the value on phones that ask for less motion.
 */
export function useCount(to: number, every: number, big = false, from = 0): number {
  const [n, setN] = useState(() => (lessMotion() ? to : from));
  useEffect(() => {
    if (n === to) return;
    const still = lessMotion();
    const step = big ? Math.ceil(Math.abs(to - n) / 5) : 1;
    const timer = setTimeout(() => setN(still ? to : n + Math.sign(to - n) * step), still ? 0 : every);
    return () => clearTimeout(timer);
  }, [n, to, every, big]);
  return n;
}
