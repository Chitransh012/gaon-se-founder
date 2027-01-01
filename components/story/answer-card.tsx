import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { StudentAnswer } from "@/lib/story/answers";
import { CoachReply } from "./coach-reply";

/** One prompt answer: the question, what was tapped and written, and the coach's reply. */
export function AnswerCard({ answer, forTeacher = false }: { answer: StudentAnswer; /** Also says which safety check fired. */ forTeacher?: boolean }) {
  const t = useTranslations("coach");
  const { question, picks, text, coach } = answer;
  const note = coach?.blocked ? t("blocked") : coach?.checks.includes("masked") ? t("masked") : null;
  return (
    <div className="flex flex-col gap-1.5 rounded-control bg-surface-2 p-3">
      <p className="text-sm text-text-muted">{question}</p>
      {picks.length > 0 && <p className="font-semibold">{picks.join(" · ")}</p>}
      {text && <p className="border-l-2 border-teal pl-3 wrap-anywhere">{text}</p>}
      {coach && (
        <div className="mt-1.5">
          <CoachReply reply={coach.reply}>
            {forTeacher && note && (
              <p className="flex items-start gap-1.5 text-sm text-warning">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {note}
              </p>
            )}
          </CoachReply>
        </div>
      )}
    </div>
  );
}
