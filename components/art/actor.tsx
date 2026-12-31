"use client";

import { domMin, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import { MOVES, type Move, type MoveName } from "./moves";
import type { CharacterProps } from "./svg";

/**
 * Puts a character on a stage (the nearest `relative overflow-hidden` box) and plays one movement.
 * Change `key` to play the same movement again. `className` sets the character's place and width.
 * People who asked their phone for less motion see only the drawing change, without movement.
 */
export function Actor({ character: Character, move = "still", flip = false, className, label }: {
  character: ComponentType<CharacterProps>;
  move?: MoveName;
  /** Characters are drawn facing right; this turns them left. */
  flip?: boolean;
  className?: string;
  label?: string;
}) {
  const { pose, from, travel, body, shadow }: Move = MOVES[move];
  return (
    // LazyMotion + domMin: only the animation part of Framer Motion is sent to the phone.
    <LazyMotion features={domMin} strict>
      <MotionConfig reducedMotion="user">
        <m.div initial={from} animate={travel} className="pointer-events-none absolute inset-0">
          <div className={cn("absolute", className)}>
            <m.div animate={shadow} className="absolute bottom-0 left-[18%] h-[5%] w-[64%] rounded-[50%] bg-black/35" />
            <m.div animate={body} style={{ originX: 0.5, originY: 1 }} className="relative">
              <Character pose={pose} label={label} className={cn("block h-auto w-full", flip && "-scale-x-100")} />
            </m.div>
          </div>
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
