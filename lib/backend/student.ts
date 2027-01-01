// Who is the signed-in student? Everything here runs AS the student, under row-level security.
import "server-only";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { StudentSessionToken } from "@/lib/students/accounts";
import { backendConfig, dbAs } from "./server";

// Our own cookie name, so a student and a teacher signed in on the same phone never mix.
// HTTP-only: page scripts can't read it. "__Host-": only this site can set it, only over HTTPS.
const STUDENT_COOKIE = "__Host-gsf.student";
const BACKEND_COOKIE = "__Host-amplifygen3.session_token";

export async function saveStudentSession({ value, maxAge }: StudentSessionToken) {
  (await cookies()).set(STUDENT_COOKIE, value, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge });
}

/** Ends this phone's session on the backend and forgets the cookie. */
export async function endStudentSession() {
  const jar = await cookies();
  const token = jar.get(STUDENT_COOKIE)?.value;
  jar.delete({ name: STUDENT_COOKIE, path: "/", secure: true });
  if (!token) return;
  const { url, key } = backendConfig();
  const answer = await fetch(`${url}/auth/sign-out`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json", origin: new URL(url).origin, cookie: `${BACKEND_COOKIE}=${encodeURIComponent(token)}` },
    body: "{}",
    cache: "no-store",
  }).catch(() => null);
  if (!answer?.ok) console.error("student sign-out: the backend session was not ended", answer?.status);
}

/** The signed-in student with their room's name, status and code, or null. Cached per request. */
export const getStudent = cache(async () => {
  const token = (await cookies()).get(STUDENT_COOKIE)?.value;
  if (!token) return null;
  const { url, key } = backendConfig();
  const auth = createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: { [BACKEND_COOKIE]: token } });
  const { data } = await auth.getSession();
  if (!data.session) return null;

  const db = dbAs(data.session.access_token);
  const [student, room, seen] = await Promise.all([
    // No filter needed: row-level security returns only the student's own row.
    db.from("students").select("id, nickname, avatar").maybeSingle(),
    db.rpc("my_room").maybeSingle(),
    // "Last active" on the teacher's dashboard.
    db.rpc("student_seen"),
  ]);
  // Not worth breaking the student's page for.
  if (seen.error) console.error("could not save last active", seen.error.code, seen.error.message);
  if (student.error || room.error) {
    const e = student.error ?? room.error;
    throw new Error(`Could not load the student: ${e?.code} ${e?.message}`);
  }
  if (!student.data || !room.data) return null; // removed by the teacher
  return {
    ...(student.data as { id: string; nickname: string; avatar: string | null }),
    room: room.data as { name: string; status: "open" | "paused"; code: string },
    db,
  };
});

/** For pages that work even in a paused room (the notebook). */
export async function requireStudent() {
  return (await getStudent()) ?? redirect("/student/join");
}

/** For pages that need an open room (map, chapters): a paused room leads to the notebook. */
export async function requireOpenRoom() {
  const student = await requireStudent();
  if (student.room.status !== "open") redirect("/student/notebook");
  return student;
}
