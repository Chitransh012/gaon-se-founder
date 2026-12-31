import type { ReactNode } from "react";

export interface ArtProps {
  className?: string;
  /** Read out by screen readers. Leave it out when nearby text already says it. */
  label?: string;
}

/** The drawings every character has. Everything else is movement (moves.ts). */
export const POSES = ["idle", "happy", "worried"] as const;
export type Pose = (typeof POSES)[number];
export interface CharacterProps extends ArtProps {
  pose?: Pose;
}

/** Shared frame for all art. No ids inside art, so the same drawing can be shown twice on a page. */
export function Art({ viewBox, className, label, cover = false, children }: ArtProps & { viewBox: string; cover?: boolean; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      // Backgrounds fill their box; the ground stays visible and the sides are cropped.
      preserveAspectRatio={cover ? "xMidYMax slice" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </svg>
  );
}
