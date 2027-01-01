"use client";

// Sound on or off, remembered on this phone. On until the student turns it off.
import { useSyncExternalStore } from "react";

const KEY = "gsf.sound";
const listeners = new Set<() => void>();
let off: boolean | null = null; // null: not read yet

/** For tap handlers. Components use useSound(). */
export function isOn(): boolean {
  if (off === null) {
    try {
      off = window.localStorage.getItem(KEY) === "off";
    } catch {
      off = false; // storage is blocked: it still works until the page closes
    }
  }
  return !off;
}

export function setSound(on: boolean) {
  off = !on;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  listeners.forEach((listener) => listener());
}

/** Calls `listener` at once when the switch is tapped, still inside that tap. */
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Every voice and sound in the app asks this first. */
export const useSound = () => useSyncExternalStore(subscribe, isOn, () => true);
