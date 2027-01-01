"use client";

import { CloudOff, House, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export interface ErrorProps {
  error: unknown;
  /** Loads the broken part again. */
  retry: () => void;
}

/** What error.tsx files show instead of a page that couldn't be opened. `home`: also a way out, where there is no menu. */
export function ErrorPanel({ error, retry, home = false }: ErrorProps & { home?: boolean }) {
  const t = useTranslations("states");
  const [pending, startTransition] = useTransition();
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert">
      <EmptyState
        icon={<CloudOff className="size-7" aria-hidden="true" />}
        title={t("errorTitle")}
        description={t("errorText")}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" loading={pending} onClick={() => startTransition(() => retry())} icon={<RotateCw className="size-5" aria-hidden="true" />}>{t("tryAgain")}</Button>
            {home && <ButtonLink href="/" icon={<House className="size-5" aria-hidden="true" />}>{t("home")}</ButtonLink>}
          </div>
        }
      />
    </div>
  );
}
