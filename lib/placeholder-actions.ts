"use server";

// Placeholder form actions for the skeleton: they ignore what was typed and
// just move to the next page, so the flow can be clicked through. Real
// sign-in, sign-up and joining replace these in later steps.
import { redirect } from "next/navigation";

export async function placeholderJoinClass(): Promise<void> {
  redirect("/student/map");
}

export async function placeholderTeacherSignIn(): Promise<void> {
  redirect("/teacher/rooms");
}

export async function placeholderForgotPassword(): Promise<void> {
  redirect("/teacher/forgot-password?sent=1");
}
