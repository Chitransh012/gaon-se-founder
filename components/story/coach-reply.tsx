import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The AI coach's words under a student's answer. No reply yet: three dots that breathe. */
export function CoachReply({ reply, children }: { reply: string | null; children?: ReactNode }) {
  const t = useTranslations("coach");
  return (
    <div className="flex items-start gap-3 rounded-card border border-violet/40 bg-ai-tint px-4 py-3">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-violet/25 text-ai">
        <Sparkles className={cn("size-5", reply === null && "animate-pulse")} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-sm font-bold text-violet">{t("name")}</p>
        {reply === null ? (
          <p className="flex min-h-7 items-center gap-2 text-text-muted">
            {t("thinking")}
            <span aria-hidden="true" className="flex gap-1.5">
              {[0, 200, 400].map((delay) => (
                <span key={delay} className="size-2 animate-pulse rounded-full bg-violet" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </span>
          </p>
        ) : (
          <p className="text-lg wrap-anywhere transition-opacity duration-200 starting:opacity-0">{reply}</p>
        )}
        {children}
      </div>
    </div>
  );
}
