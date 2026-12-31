import { BookOpen, Pause, Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PlaceholderNote } from "@/components/auth-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireStudent } from "@/lib/backend/student";

/** The one student page that still works while the teacher has paused the room. */
export default async function NotebookPage() {
  const { room } = await requireStudent();
  const paused = room.status !== "open";
  const t = await getTranslations("notebook");
  const tj = await getTranslations("join");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      {paused && (
        <p role="status" className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
          <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>{tj("paused")}</span>
        </p>
      )}
      <EmptyState
        icon={<BookOpen className="size-7" aria-hidden="true" />}
        title={t("emptyTitle")}
        description={t("emptyText")}
        action={
          paused ? undefined : (
            <ButtonLink href="/student/chapter/1" variant="primary" icon={<Play className="size-5" aria-hidden="true" />}>
              {t("startChapter1")}
            </ButtonLink>
          )
        }
      />
      <PlaceholderNote />
    </>
  );
}
