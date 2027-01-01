"use client";

import { ErrorPanel, type ErrorProps } from "@/components/states/error-panel";
import { Logo } from "@/components/ui/app-header";

/** Any page, or the frame around it, that couldn't be opened. */
export default function RootError(props: ErrorProps) {
  return (
    <main id="main" className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <Logo />
      <ErrorPanel {...props} home />
    </main>
  );
}
