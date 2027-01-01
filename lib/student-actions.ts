"use server";

// Server actions for student join and sign-in, and for the teacher's buttons that touch the
// hidden student accounts: Reset PIN, Remove student and Delete room. Anyone can call these, so the functions they use (lib/students/accounts.ts) check every value again.
// Only this file and lib/coach/records.ts may use service_role.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteRoom, removeStudent } from "@/lib/backend/rooms";
import { serviceRole } from "@/lib/backend/service-role";
import { endStudentSession, saveStudentSession } from "@/lib/backend/student";
import { requireTeacher } from "@/lib/backend/teacher";
import { checkRoom, deleteStudentLogins, joinRoom, resetStudentPin, signInStudent, type JoinResult, type SignInResult } from "@/lib/students/accounts";
import { isUuid } from "@/lib/uuid";

type Failed<T> = Exclude<T, { ok: true }>;

export async function checkRoomAction(code: string) {
  return checkRoom(serviceRole(), code);
}

/** Opens the map on success; returns only when it didn't work. */
export async function joinRoomAction(input: { code: string; nickname: string; avatar: string; pin: string }): Promise<Failed<JoinResult>> {
  const result = await joinRoom(serviceRole(), input);
  if (!result.ok) return result;
  await saveStudentSession(result.session);
  redirect("/student/map");
}

/** Opens the map on success (the map sends a paused room on to the notebook). */
export async function signInStudentAction(input: { code: string; nickname: string; pin: string }): Promise<Failed<SignInResult>> {
  const result = await signInStudent(serviceRole(), input);
  if (!result.ok) return result;
  await saveStudentSession(result.session);
  redirect("/student/map");
}

/**
 * The teacher's "Reset PIN" button. Returns the new PIN to show her once, or null if the student
 * isn't in one of her rooms. Who she is comes from her own session, and resetStudentPin checks
 * that she owns the student's room before it changes anything.
 */
export async function resetPinAction(studentId: string): Promise<string | null> {
  const { user } = await requireTeacher();
  return isUuid(studentId) ? resetStudentPin(serviceRole(), user.id, studentId) : null;
}

// Remove and Delete: service_role deletes only the hidden sign-in accounts, after checking that
// this teacher owns the room. Everything else is deleted as the teacher, under row-level security.

/** False: the student is already gone, or isn't in one of her rooms. */
export async function removeStudentAction(studentId: string): Promise<boolean> {
  const { user, db } = await requireTeacher();
  if (!isUuid(studentId)) return false;
  const logins = await deleteStudentLogins(serviceRole(), user.id, { studentId });
  // Usually gone along with the account; a sample student has no account, only this row.
  const row = await removeStudent(db, studentId);
  return logins > 0 || row;
}

/** Opens the rooms list afterwards, also when the room was already gone. */
export async function deleteRoomAction(roomId: string): Promise<void> {
  const { user, db } = await requireTeacher();
  if (isUuid(roomId)) {
    await deleteStudentLogins(serviceRole(), user.id, { roomId });
    await deleteRoom(db, roomId);
  }
  revalidatePath("/teacher/rooms");
  redirect("/teacher/rooms");
}

/** "Switch student" on a shared phone: sign this student out and open the join page. */
export async function switchStudent(): Promise<void> {
  await endStudentSession();
  redirect("/student/join");
}
