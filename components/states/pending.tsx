"use client";

// Small signs that a tap has worked, for links and forms on slow internet.
import { LoaderCircle } from "lucide-react";
import { useLinkStatus } from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { cn } from "@/lib/cn";

const spinner = <LoaderCircle className="size-5 shrink-0 animate-spin" aria-hidden="true" />;

/** Inside a <Link>: its icon, or a spinner while the next page is on its way. */
export function LinkIcon({ children }: { children?: ReactNode }) {
  return useLinkStatus().pending ? spinner : children;
}

/** Inside a <form>: its icon, or a spinner while the form is being sent. */
export function FormIcon({ children }: { children: ReactNode }) {
  return useFormStatus().pending ? spinner : children;
}

/** Inside a <form> with several buttons: the text of the tapped one breathes while the form is being sent. */
export function FormLabel({ name, value, children }: { name: string; value: string; children: ReactNode }) {
  const { pending, data } = useFormStatus();
  return <span className={cn(pending && data.get(name) === value && "animate-pulse")}>{children}</span>;
}

/**
 * A form for one server action. Without internet it says so; otherwise the error would replace the whole page.
 * A tap before the page's JavaScript has started isn't lost: React sends it afterwards.
 */
export function ActionForm({ action, children, ...props }: Omit<FormHTMLAttributes<HTMLFormElement>, "action"> & { action: (data: FormData) => Promise<void> }) {
  const [failed, setFailed] = useState(false);
  async function run(data: FormData) {
    setFailed(false);
    try {
      await action(data);
    } catch (e) {
      unstable_rethrow(e); // a redirect: let Next.js do it
      setFailed(true);
    }
  }
  return (
    <>
      <form action={run} {...props}>{children}</form>
      {failed && <OfflineToast onDone={() => setFailed(false)} />}
    </>
  );
}

/** "Can't reach the server", above the bottom bar, for 6 seconds. */
export function OfflineToast({ onDone }: { onDone: () => void }) {
  const t = useTranslations("authErrors");
  useEffect(() => {
    const timer = setTimeout(onDone, 6000);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md text-left font-normal shadow-card">
      <FormAlert>{t("offline")}</FormAlert>
    </div>
  );
}
