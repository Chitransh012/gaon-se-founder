import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

const grey = "animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none";

/** What loading.tsx files show between the header and the bottom bar. It waits a moment, so a fast page doesn't flicker. */
export function PageLoading({ cards = 2 }: { cards?: number }) {
  const t = useTranslations("states");
  return (
    <div className="flex flex-col gap-6 transition-opacity delay-150 duration-200 starting:opacity-0">
      <p role="status" className="flex items-center gap-3 text-text-muted">
        <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        {t("loading")}
      </p>
      {Array.from({ length: cards }, (_, i) => <div key={i} aria-hidden="true" className={`${grey} ${i ? "h-28" : "h-52"}`} />)}
    </div>
  );
}

/** The same for a whole page, while even its header is on its way. */
export function FullPageLoading() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-4 py-24 sm:px-6">
      <PageLoading />
    </main>
  );
}
