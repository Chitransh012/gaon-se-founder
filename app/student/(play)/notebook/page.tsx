import { BookOpen, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { PlaceholderNote } from "@/components/auth-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotebookPage() {
  const t = useTranslations("notebook");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <EmptyState
        icon={<BookOpen className="size-7" aria-hidden="true" />}
        title={t("emptyTitle")}
        description={t("emptyText")}
        action={
          <ButtonLink href="/student/chapter/1" variant="primary" icon={<Play className="size-5" aria-hidden="true" />}>
            {t("startChapter1")}
          </ButtonLink>
        }
      />
      <PlaceholderNote />
    </>
  );
}
