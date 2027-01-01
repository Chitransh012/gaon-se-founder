// "Sample data": shown wherever the made-up class appears (/demo, and the demo teacher's sample room).
import { FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

export function SampleBadge({ className }: { className?: string }) {
  const t = useTranslations("demo");
  return (
    <Badge tone="warning" icon={<FlaskConical className="size-4" aria-hidden="true" />} className={className}>
      {t("badge")}
    </Badge>
  );
}

/** Why there are no buttons here. `readOnly`: on /demo. `settings`: also where to try the buttons. */
export function SampleNote({ readOnly, settings = false, className }: { readOnly: boolean; settings?: boolean; className?: string }) {
  const t = useTranslations("demo");
  return (
    <p className={cn("text-text-muted", className)}>
      {t(readOnly ? "noteView" : "noteTeacher")}
      {(settings || !readOnly) && ` ${t(readOnly ? "noteSignIn" : "noteOwnRoom")}`}
    </p>
  );
}
