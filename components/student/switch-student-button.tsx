import { UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { ActionForm, FormIcon } from "@/components/states/pending";
import { Button } from "@/components/ui/button";
import { switchStudent } from "@/lib/student-actions";

/** Signs this student out and opens the join page. */
export function SwitchStudentButton({ className }: { className?: string }) {
  const t = useTranslations("nav");
  return (
    <ActionForm action={switchStudent} className={className}>
      <Button type="submit" className="w-full" icon={<FormIcon><UserRound className="size-5" aria-hidden="true" /></FormIcon>}>
        {t("switchStudent")}
      </Button>
    </ActionForm>
  );
}
