// The gate for every protected /teacher page: signed in, email verified, teacher profile.
import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dbAs, getSession } from "./server";

export interface TeacherProfile {
  id: string;
  display_name: string;
  school: string | null;
}

/** The teacher's profile row, read as the teacher (RLS returns only their own). */
export async function readOwnProfile(accessToken: string): Promise<TeacherProfile | null> {
  const { data, error } = await dbAs(accessToken)
    .from("teacher_profiles")
    .select("id, display_name, school")
    .maybeSingle();
  if (error) throw new Error(`Could not read the teacher profile: ${error.code} ${error.message}`);
  return data;
}

/**
 * Call at the top of every protected teacher page. Redirects:
 * - not signed in            -> /teacher/login
 * - email not verified yet   -> /teacher/verify (enter the 6-digit code)
 * - verified, no profile yet -> /teacher/verify (finishes setup and creates the profile)
 * Returns the teacher's profile and a database client that runs as the teacher.
 */
export const requireTeacher = cache(async () => {
  const session = await getSession();
  if (!session) redirect("/teacher/login");
  if (!session.user.emailVerified) redirect("/teacher/verify");
  const profile = await readOwnProfile(session.access_token);
  if (!profile) redirect("/teacher/verify");
  return { user: session.user, profile, db: dbAs(session.access_token) };
});
