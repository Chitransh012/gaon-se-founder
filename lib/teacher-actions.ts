"use server";

// Server actions for teacher accounts. They run as the signed-in teacher (their JWT),
// so the database's row-level security applies. Only the quiz mark is then saved by the server
// (lib/quiz/review.ts), after a read as the teacher has shown that the quiz is her own student's.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createRoom, setClassSize, setRoomStatus } from "@/lib/backend/rooms";
import { dbAs, getSession } from "@/lib/backend/server";
import { readOwnProfile, requireTeacher } from "@/lib/backend/teacher";
import { markQuizAnswer } from "@/lib/quiz/review";
import { cleanClassSize, cleanRoomName } from "@/lib/room-name";
import { isUuid } from "@/lib/uuid";

/** Creates a room for the signed-in teacher. Null: the name is empty or too long. */
export async function createRoomAction(nameInput: string): Promise<{ name: string; code: string } | null> {
  const { db } = await requireTeacher(); // signed out: goes to the sign-in page
  const name = cleanRoomName(nameInput);
  if (!name) return null;
  const room = await createRoom(db, name);
  revalidatePath("/teacher/rooms"); // the list behind the form shows the new room
  return { name: room.name, code: room.code };
}

/** Pause or reopen. False: the room is already gone, or isn't hers. */
export async function setRoomPausedAction(roomId: string, paused: boolean): Promise<boolean> {
  const { db } = await requireTeacher();
  return isUuid(roomId) && setRoomStatus(db, roomId, paused === true ? "paused" : "open");
}

/** Empty text: no class size. False: not a size we accept, or the room is gone or isn't hers. */
export async function setClassSizeAction(roomId: string, sizeInput: string): Promise<boolean> {
  const { db } = await requireTeacher();
  const size = cleanClassSize(sizeInput);
  return isUuid(roomId) && size !== undefined && setClassSize(db, roomId, size);
}

/** Marks a quiz answer the AI couldn't check. False: gone, not hers, or not an answer she can mark. */
export async function markQuizAnswerAction(roomId: string, studentId: string, phase: string, question: string, correct: boolean): Promise<boolean> {
  const { db } = await requireTeacher();
  return markQuizAnswer(db, roomId, studentId, phase, question, correct);
}

export type SetupResult = { ok: false; reason: "signedOut" | "notVerified" | "failed" };

/**
 * After the email code is accepted: create the teacher's profile row (name from their
 * account, school from the sign-up form), then open their classes. Safe to call twice.
 */
export async function completeTeacherSetup(school: string | null): Promise<SetupResult> {
  const session = await getSession();
  if (!session) return { ok: false, reason: "signedOut" };
  // The fresh JWT's email_verified claim; the database policy checks the same claim.
  if (!session.user.emailVerified) return { ok: false, reason: "notVerified" };

  if (!(await readOwnProfile(session.access_token))) {
    const name = (session.user.name ?? "").trim().slice(0, 80) || (session.user.email ?? "").split("@")[0];
    const cleanSchool = school?.trim().slice(0, 120) || null;
    const { error } = await dbAs(session.access_token)
      .from("teacher_profiles")
      .insert({ display_name: name, school: cleanSchool });
    // WRITE_CONFLICT here can mean the row already exists (a double click): check again.
    if (error && !(await readOwnProfile(session.access_token))) {
      console.error("teacher profile insert failed", error.code, error.message);
      return { ok: false, reason: "failed" };
    }
  }
  redirect("/teacher/rooms");
}
