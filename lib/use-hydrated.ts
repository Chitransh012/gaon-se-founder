"use client";

import { useSyncExternalStore } from "react";

/**
 * False during the server render and until this page's JavaScript has started, true after.
 * Submit buttons stay disabled until then: a tap before that would make the browser send the
 * form by itself, without our code.
 */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}
