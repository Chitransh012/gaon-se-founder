// POST /student/save: one chapter's progress, sent by the phone after every scene (lib/story/outbox.ts).
// Runs as the signed-in student, under row-level security. The points are worked out here from
// the choices, never taken from the phone. A plain address, not a server action, so a phone that
// still has an older version of the page open can send its work after we deploy a new one.
import { getStudent } from "@/lib/backend/student";
import { loadChapter } from "@/lib/story/chapter-files";
import { openChapter, parseSave } from "@/lib/story/progress";
import { listProgress, saveStory } from "@/lib/story/store";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function POST(request: Request) {
  // JSON only: another website's form can't send that, and our cookie is SameSite=Lax as well.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { reason: "notJson" });
  const body = (await request.json().catch(() => null)) as { studentId?: unknown; chapter?: unknown; save?: unknown } | null;
  const save = parseSave(body?.save);
  const chapter = typeof body?.chapter === "number" ? await loadChapter(body.chapter) : null;
  if (!save || !chapter) return answer(400, { reason: "badSave" });

  const student = await getStudent();
  if (!student) return answer(401, { reason: "signedOut" });
  // A shared phone: this work belongs to a classmate who was signed in before.
  if (body?.studentId !== student.id) return answer(409, { reason: "otherStudent" });
  // The database refuses it too; this gives the phone a clear reason.
  if (student.room.status !== "open") return answer(423, { reason: "paused" });

  const done = (await listProgress(student.db, student.id)).filter((c) => c.completed).map((c) => c.chapter);
  if (chapter.chapter > openChapter(done)) return answer(403, { reason: "locked" });

  try {
    return answer(200, await saveStory(student.db, student.id, chapter, save));
  } catch (e) {
    console.error("story save failed", e instanceof Error ? e.message : e);
    return answer(503, { reason: "failed" }); // the phone keeps its copy and tries again
  }
}
