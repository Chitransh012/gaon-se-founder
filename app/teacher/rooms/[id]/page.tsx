import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { RoomDashboard } from "@/components/teacher/room-dashboard";
import { ButtonLink } from "@/components/ui/button";
import { loadRoom } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";

export default async function RoomDashboardPage({ params }: PageProps<"/teacher/rooms/[id]">) {
  const { id } = await params;
  const { db } = await requireTeacher();
  // Runs as the teacher: another teacher's room simply isn't found (RLS), so it 404s.
  const locale = await getLocale();
  const room = await loadRoom(db, id, locale);
  if (!room) notFound();
  const t = await getTranslations("room");
  return (
    <>
      <ButtonLink href="/teacher/rooms" variant="ghost" className="self-start" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
        {t("back")}
      </ButtonLink>
      {/* A new key: in the sample class, the report changes with the language. */}
      <RoomDashboard key={room.locked ? locale : undefined} initial={room} />
    </>
  );
}
