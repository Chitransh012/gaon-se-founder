"use server";

// Server actions for the student join page. Anyone can call these, so the functions they use
// (lib/students/accounts.ts) check every value again. Only this file may use service_role.
import { redirect } from "next/navigation";
import { serviceRole } from "@/lib/backend/service-role";
import { endStudentSession, saveStudentSession } from "@/lib/backend/student";
import { checkRoom, joinRoom, signInStudent, type JoinResult, type SignInResult } from "@/lib/students/accounts";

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

/** "Switch student" on a shared phone: sign this student out and open the join page. */
export async function switchStudent(): Promise<void> {
  await endStudentSession();
  redirect("/student/join");
}
