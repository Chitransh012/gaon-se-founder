import { cn } from "@/lib/cn";

/**
 * Bilingual label: "English / हिंदी". The Hindi part is marked lang="hi" so
 * screen readers pronounce it correctly, and it may wrap to its own line.
 * stacked: put the Hindi on a second line in muted colour.
 */
export function Bi({
  en,
  hi,
  stacked = false,
  className,
}: {
  en: string;
  hi: string;
  stacked?: boolean;
  className?: string;
}) {
  if (stacked) {
    return (
      <span className={cn("inline-flex flex-col", className)}>
        <span>{en}</span>
        <span lang="hi" className="text-[0.9em] font-normal text-text-muted">
          {hi}
        </span>
      </span>
    );
  }
  return (
    <span className={className}>
      {en} <span aria-hidden="true">/</span> <span lang="hi">{hi}</span>
    </span>
  );
}
