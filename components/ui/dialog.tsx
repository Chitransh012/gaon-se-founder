"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A box over the page, using the browser's own <dialog>: it keeps keyboard focus inside, closes
 * with Esc, and puts focus back on the button that opened it. Show it by rendering it.
 * `panel`: slides in from the right (full width on phones) instead of a box in the middle.
 */
export function Dialog({ title, onClose, panel = false, children }: { title: ReactNode; onClose: () => void; panel?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Some browsers close it themselves on a second Esc: keep our state in step.
      onClose={(e) => {
        if (e.target === e.currentTarget && !e.currentTarget.open) onClose();
      }}
      className={cn(
        "border-border bg-surface text-text overflow-y-auto overscroll-contain shadow-card backdrop:bg-black/70",
        "transition-[opacity,translate] duration-200 ease-out starting:opacity-0",
        panel
          ? "mr-0 ml-auto h-dvh max-h-none w-full max-w-none border-l p-4 sm:max-w-md sm:p-6 sm:starting:translate-x-8"
          : "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-sheet border p-6",
      )}
    >
      <div className="flex flex-col gap-5">
        <h2 id={titleId} className="text-xl font-semibold wrap-anywhere">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
