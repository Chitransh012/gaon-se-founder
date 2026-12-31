"use server";

// Placeholder form action for the skeleton: it ignores what was typed and just moves to the
// next page, so the student flow can be clicked through. Real joining replaces it in Phase 4.
import { redirect } from "next/navigation";

export async function placeholderJoinClass(): Promise<void> {
  redirect("/student/map");
}
