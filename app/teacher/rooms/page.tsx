import { ArrowRight, Plus, School } from "lucide-react";
import { useTranslations } from "next-intl";
import { PlaceholderNote } from "@/components/auth-card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default function TeacherRoomsPage() {
  const t = useTranslations("rooms");
  const ts = useTranslations("sample");
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-text-muted">{t("subtitle")}</p>
        </div>
        <Button variant="primary" icon={<Plus className="size-5" aria-hidden="true" />}>
          {t("createRoom")}
        </Button>
      </div>

      {/* Sample class so the dashboard can be opened. */}
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <li>
          <Card className="flex h-full flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success">{t("open")}</Badge>
              <Badge tone="neutral" icon={false}>{t("sampleLabel")}</Badge>
            </div>
            <h2 className="text-lg font-semibold">{ts("className")}</h2>
            <p className="font-bold tracking-wider text-amber tabular-nums">GSF-482</p>
            <p className="text-text-muted">{t("students", { count: 28 })}</p>
            <ButtonLink href="/teacher/rooms/demo" variant="teal" className="mt-auto" icon={<ArrowRight className="size-5" aria-hidden="true" />}>
              {t("openDashboard")}
            </ButtonLink>
          </Card>
        </li>
      </ul>

      <EmptyState
        icon={<School className="size-7" aria-hidden="true" />}
        title={t("emptyTitle")}
        description={t("emptyText")}
        action={<Button variant="teal" icon={<Plus className="size-5" aria-hidden="true" />}>{t("createRoom")}</Button>}
      />
      <PlaceholderNote />
    </>
  );
}
