import { redirect } from "next/navigation";
import { EndingPlayer } from "@/components/ending/ending-player";
import { requireOpenRoom } from "@/lib/backend/student";
import { certificateFacts, viewEnding } from "@/lib/ending/store";
import { loadQuizAnswers } from "@/lib/quiz/store";

/** After the final quiz: My Founder Plan, three missions and the certificate. Can be opened again later. */
export default async function EndingPage() {
  const student = await requireOpenRoom();
  const { after } = await loadQuizAnswers(student.db, student.id);
  if (!after) redirect("/student/map");
  const [view, certificate] = await Promise.all([viewEnding(student), certificateFacts(student, after)]);
  return <EndingPlayer studentId={student.id} certificate={certificate} {...view} />;
}
