import { UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { switchStudent } from "@/lib/student-actions";

/** Signs this student out and opens the join page. A plain form: works before JavaScript loads. */
export function SwitchStudentButton({ className }: { className?: string }) {
  const t = useTranslations("nav");
  return (
    <form action={switchStudent} className={className}>
      <Button type="submit" className="w-full" icon={<UserRound className="size-5" aria-hidden="true" />}>
        {t("switchStudent")}
      </Button>
    </form>
  );
}
