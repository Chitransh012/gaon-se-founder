import { redirect } from "next/navigation";

// /teacher -> the teacher's classes (which send signed-out visitors to sign-in).
export default function TeacherIndexPage() {
  redirect("/teacher/rooms");
}
