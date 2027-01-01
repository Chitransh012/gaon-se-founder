// GET /teacher/rooms/[id]/data: the room dashboard's numbers, asked for every 30 seconds while
// the page is open. Same check and same query as the page: runs as the teacher, under RLS.
import { getLocale } from "next-intl/server";
import { loadRoom } from "@/lib/backend/rooms";
import { requireTeacher } from "@/lib/backend/teacher";

export async function GET(_request: Request, { params }: RouteContext<"/teacher/rooms/[id]/data">) {
  const { id } = await params;
  const { db } = await requireTeacher(); // signed out: redirects to the sign-in page
  const room = await loadRoom(db, id, await getLocale());
  return Response.json(room, { status: room ? 200 : 404, headers: { "cache-control": "private, no-store" } });
}
