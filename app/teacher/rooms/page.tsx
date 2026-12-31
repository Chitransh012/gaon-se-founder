import { ArrowRight, Plus, School } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PlaceholderNote } from "@/components/auth-card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireTeacher } from "@/lib/backend/teacher";

export default async function TeacherRoomsPage() {
  // Runs as the teacher: row-level security returns only her own rooms.
  const { db } = await requireTeacher();
  const { data: rooms, error } = await db
    .from("rooms")
    .select("id, name, code, status")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load classes: ${error.code} ${error.message}`);

  const t = await getTranslations("rooms");
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="text-text-muted">{t("subtitle")}</p>
        </div>
        {/* Creating a class comes in a later step. */}
        <Button variant="primary" icon={<Plus className="size-5" aria-hidden="true" />}>
          {t("createRoom")}
        </Button>
      </div>

      {rooms.length === 0 ? (
        <EmptyState
          icon={<School className="size-7" aria-hidden="true" />}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={<Button variant="teal" icon={<Plus className="size-5" aria-hidden="true" />}>{t("createRoom")}</Button>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id}>
              <Card className="flex h-full flex-col gap-3">
                <div>
                  {room.status === "open" ? <Badge tone="success">{t("open")}</Badge> : <Badge tone="warning">{t("paused")}</Badge>}
                </div>
                <h2 className="text-lg font-semibold">{room.name}</h2>
                <p className="font-bold tracking-wider text-amber tabular-nums">{room.code}</p>
                <ButtonLink href={`/teacher/rooms/${room.id}`} variant="teal" className="mt-auto" icon={<ArrowRight className="size-5" aria-hidden="true" />}>
                  {t("openDashboard")}
                </ButtonLink>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <PlaceholderNote />
    </>
  );
}
