"use server";

// Server actions for teacher accounts. They run as the signed-in teacher (their JWT),
// never as service_role, so the database's row-level security still applies.
import { redirect } from "next/navigation";
import { dbAs, getSession } from "@/lib/backend/server";
import { readOwnProfile } from "@/lib/backend/teacher";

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
