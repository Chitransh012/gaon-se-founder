// POST /api/coach: the AI coach's reply to one prompt answer of the signed-in student.
// The phone only says WHICH answer. The words come from the database, read as the student under
// row-level security, so the coach always replies to what was really saved.
import { getTranslations } from "next-intl/server";
import { generateText } from "@/lib/ai";
import { getStudent } from "@/lib/backend/student";
import { askCoach, COACH_SYSTEM } from "@/lib/coach/coach";
import { saveCoachReply } from "@/lib/coach/records";
import { loadChapter } from "@/lib/story/chapter-files";
import { askFor, PROMPT_TYPES, splitPicks, type PromptType } from "@/lib/story/format";
import { loadAnswerForCoach } from "@/lib/story/store";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function POST(request: Request) {
  // JSON only, like /student/save: another website's form can't send that.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return answer(415, { reason: "notJson" });
  const body = (await request.json().catch(() => null)) as { studentId?: unknown; chapter?: unknown; type?: unknown } | null;
  const chapter = typeof body?.chapter === "number" ? await loadChapter(body.chapter) : null;
  const type = PROMPT_TYPES.find((name) => name === body?.type) as PromptType | undefined;
  const scene = chapter?.scenes.find((s) => s.type === "prompt" && s.prompt.type === type);
  if (!chapter || !type || scene?.type !== "prompt") return answer(400, { reason: "badRequest" });

  const student = await getStudent();
  if (!student) return answer(401, { reason: "signedOut" });
  if (body?.studentId !== student.id) return answer(409, { reason: "otherStudent" }); // a shared phone
  if (student.room.status !== "open") return answer(423, { reason: "paused" });

  const load = () => loadAnswerForCoach(student.db, student.id, chapter.chapter, type);
  const mine = await load();
  if (!mine?.text) return answer(404, { reason: "noAnswer" });
  if (mine.reply) return answer(200, { reply: mine.reply }); // one reply per answer

  const text = (await getTranslations({ locale: mine.language })) as unknown as (key: string) => string;
  const question = `${text(scene.prompt.question)} ${text(askFor(scene.prompt, splitPicks(mine.option)))}`;
  const reply = await askCoach(
    { chapter: chapter.chapter, question, text: mine.text, locale: mine.language },
    (prompt) => generateText(prompt, { countFor: student.id, system: COACH_SYSTEM, retryWhenBusy: true }),
  );
  // "busy" is not a reply to this answer, so it isn't stored: the student can ask again later.
  if (reply.status !== "busy") {
    const stored = await saveCoachReply(mine.id, { text: reply.text, blocked: reply.status === "blocked", checks: reply.checks });
    // Asked twice at the same moment: show the one that was stored.
    if (!stored) reply.text = (await load())?.reply ?? reply.text;
  }
  return answer(200, { reply: reply.text });
}
