// Movements for every character. A drawing never changes to walk or jump: Framer Motion moves,
// tilts and squashes it. Feet are the fixed point, so characters stay on the ground.
import type { TargetAndTransition } from "motion/react";
import type { Pose } from "./svg";

export interface Move {
  pose: Pose;
  /** Where on the stage it starts, so it isn't seen in its place for a moment first. */
  from?: { x: string };
  /** Across the stage. "-100%" starts outside the left edge, "100%" outside the right one. */
  travel?: TargetAndTransition;
  /** The body itself: hop, tilt, squash. */
  body?: TargetAndTransition;
  /** The shadow on the ground gets smaller while the feet are in the air. */
  shadow?: TargetAndTransition;
}

const hop = { duration: 1, times: [0, 0.12, 0.4, 0.62, 0.8, 1] };

export const MOVES = {
  still: { pose: "idle" },
  // Six little steps: up and down, leaning from foot to foot.
  walkIn: {
    pose: "idle",
    from: { x: "-100%" },
    travel: { x: ["-100%", "0%"], transition: { duration: 2.1, ease: "linear" } },
    body: {
      y: [0, -10, 0, -10, 0, -10, 0, -10, 0, -10, 0, -10, 0],
      rotate: [2, 5, 2, -2, 2, 5, 2, -2, 2, 5, 2, -2, 0],
      transition: { duration: 2.1, ease: "easeInOut" },
    },
  },
  walkInRight: {
    pose: "idle",
    from: { x: "100%" },
    travel: { x: ["100%", "0%"], transition: { duration: 2.1, ease: "linear" } },
    body: {
      y: [0, -10, 0, -10, 0, -10, 0, -10, 0, -10, 0, -10, 0],
      rotate: [-2, -5, -2, 2, -2, -5, -2, 2, -2, -5, -2, 2, 0],
      transition: { duration: 2.1, ease: "easeInOut" },
    },
  },
  // On a cycle: smooth, without steps, slower at the end. From the left only, as it faces right.
  rideIn: {
    pose: "happy",
    from: { x: "-100%" },
    travel: { x: ["-100%", "0%"], transition: { duration: 2.1, ease: "easeOut" } },
  },
  bounce: {
    pose: "idle",
    body: { y: [0, 0, -30, 0, -8, 0], scaleY: [1, 0.92, 1.05, 0.94, 1, 1], scaleX: [1, 1.06, 0.97, 1.05, 1, 1], transition: hop },
    shadow: { scale: [1, 1.1, 0.7, 1.08, 0.9, 1], transition: hop },
  },
  happy: {
    pose: "happy",
    body: {
      y: [0, 0, -48, 0, -30, 0],
      scaleY: [1, 0.88, 1.06, 0.92, 1.03, 1],
      scaleX: [1, 1.08, 0.96, 1.06, 0.98, 1],
      rotate: [0, 0, -5, 0, 5, 0],
      transition: { ...hop, duration: 1.2 },
    },
    shadow: { scale: [1, 1.1, 0.6, 1.08, 0.75, 1], transition: { ...hop, duration: 1.2 } },
  },
} satisfies Record<string, Move>;

export type MoveName = keyof typeof MOVES;
