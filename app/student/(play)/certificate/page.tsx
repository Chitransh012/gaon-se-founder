import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { EndingCards } from "@/components/ending/ending-cards";
import { requireStudent } from "@/lib/backend/student";
import { certificateFacts, viewEnding } from "@/lib/ending/store";
import { loadQuizAnswers } from "@/lib/quiz/store";

/** The certificate alone. Works in a paused room too. */
export default async function CertificatePage() {
  const student = await requireStudent();
  const { after } = await loadQuizAnswers(student.db, student.id);
  if (!after) redirect("/student/map"); // in a paused room the map leads on to the notebook
  const [view, certificate, t] = await Promise.all([viewEnding(student), certificateFacts(student, after), getTranslations("ending")]);
  return (
    <>
      <h1 className="sr-only">{t("certificateTitle")}</h1>
      <EndingCards {...view} plan={null} certificate={certificate} />
    </>
  );
}
