import { ArrowRight, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CreateRoom } from "@/components/teacher/create-room";
import { SampleBadge } from "@/components/demo/sample-note";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyCodeButton } from "@/components/ui/copy-button";
import { listRooms } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";

export default async function TeacherRoomsPage() {
  // Runs as the teacher: row-level security returns only her own rooms.
  const { db } = await requireTeacher();
  const rooms = await listRooms(db);
  const t = await getTranslations("rooms");
  return (
    <>
      <CreateRoom hasRooms={rooms.length > 0} />
      {rooms.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id}>
              <Card className="flex h-full flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {room.locked ? <SampleBadge /> : room.status === "open" ? <Badge tone="success">{t("open")}</Badge> : <Badge tone="warning">{t("paused")}</Badge>}
                  <span className="flex items-center gap-2 text-sm text-text-muted">
                    <Users className="size-4" aria-hidden="true" />
                    {t("students", { count: room.students })}
                  </span>
                </div>
                <h2 className="text-lg font-semibold wrap-anywhere">{room.name}</h2>
                {room.locked ? (
                  <p className="text-sm text-text-muted">{t("sampleText")}</p>
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-xl font-bold tracking-wider text-amber tabular-nums">{room.code}</span>
                    <CopyCodeButton code={room.code} className="text-amber" />
                  </div>
                )}
                <ButtonLink href={`/teacher/rooms/${room.id}`} variant="teal" className="mt-auto" icon={<ArrowRight className="size-5" aria-hidden="true" />}>
                  {t("openDashboard")}
                </ButtonLink>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
