"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * A Next.js link that gets the next page ready only when a finger, the mouse or the keyboard reaches it.
 * A plain <Link> does so as soon as it is on the screen: on a cheap phone, the home page then also loads and
 * runs the code of the sign-in pages. Use a plain <Link> only for the one page a student surely opens next.
 */
export function CalmLink({ children, ...props }: Omit<ComponentProps<typeof Link>, "prefetch" | "onPointerEnter" | "onTouchStart" | "onFocus">) {
  const [near, setNear] = useState(false);
  const warm = () => setNear(true);
  return <Link {...props} prefetch={near ? null : false} onPointerEnter={warm} onTouchStart={warm} onFocus={warm}>{children}<LinkPulse /></Link>;
}

/** Put inside a link: the whole link breathes while the next page is on its way (`a:has([data-pending])` in globals.css). */
export function LinkPulse() {
  return useLinkStatus().pending ? <span data-pending hidden /> : null;
}
