import { ArrowLeft, School } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

/** A deleted room, or another teacher's: row-level security makes both look the same. */
export default function RoomNotFound() {
  const t = useTranslations("states");
  const tr = useTranslations("room");
  return (
    <EmptyState
      icon={<School className="size-7" aria-hidden="true" />}
      title={t("roomGoneTitle")}
      description={t("roomGoneText")}
      action={<ButtonLink href="/teacher/rooms" variant="primary" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>{tr("back")}</ButtonLink>}
    />
  );
}
