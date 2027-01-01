// Ideas Wall: one card for each student, to show to the class. The words are safe to show: phone numbers
// are taken out and rude words hide the quote (wordsToShow in lib/ending/plan.ts).
import { Briefcase, Bus, CircleHelp, Droplets, Lightbulb, Smartphone, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StudentAvatar } from "@/components/student/pictures";
import type { RoomStudent } from "@/lib/backend/rooms";
import { cn } from "@/lib/cn";

const PROBLEMS: Record<NonNullable<RoomStudent["idea"]>["problem"]["pick"], [LucideIcon, string, string]> = {
  water: [Droplets, "text-teal", "border-teal/40 from-teal/15"],
  transport: [Bus, "text-indigo", "border-indigo/40 from-indigo/15"],
  phone: [Smartphone, "text-violet", "border-violet/40 from-violet/15"],
  money: [Briefcase, "text-amber", "border-amber/40 from-amber/15"],
  other: [CircleHelp, "text-pink", "border-pink/40 from-pink/15"],
};

export function IdeasWall({ students }: { students: RoomStudent[] }) {
  const t = useTranslations("room.ideasWall");
  const withIdea = students.flatMap((s) => (s.idea ? [{ ...s, idea: s.idea }] : []));
  const missing = students.length - withIdea.length;
  return (
    <section aria-labelledby="wall" className="flex flex-col gap-4">
      <div>
        <h2 id="wall" className="text-xl font-semibold">{t("heading")}</h2>
        <p className="text-text-muted">
          {t("count", { count: withIdea.length })}
          {missing > 0 && ` ${t("missing", { count: missing })}`}
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {withIdea.map(({ id, nickname, avatar, chapters, idea: { problem, step } }) => {
          const [Icon, tone, card] = PROBLEMS[problem.pick];
          return (
            <li key={id} className={cn("flex flex-col gap-4 rounded-card border bg-surface bg-linear-to-b to-transparent to-60% p-4 shadow-card", card)}>
              <h3 className="flex items-center gap-3 text-lg font-semibold">
                <StudentAvatar avatar={avatar} name={nickname} />
                <span className="min-w-0 wrap-anywhere">{nickname}</span>
              </h3>
              <div className="flex flex-col gap-1">
                <p className={cn("flex items-center gap-2 text-sm font-semibold", tone)}>
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {t("problem", { problem: t(`problems.${problem.pick}`) })}
                </p>
                {problem.words && <p className="wrap-anywhere">“{problem.words}”</p>}
              </div>
              <div className="mt-auto flex flex-col gap-1 rounded-control bg-bg/50 p-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-amber">
                  <Lightbulb className="size-5 shrink-0" aria-hidden="true" />
                  {t("idea")}
                </p>
                <p className={cn("wrap-anywhere", step.words ? "text-lg font-semibold" : "text-text-muted")}>{step.words ? `“${step.words}”` : t(chapters[1].status === "done" ? "hiddenIdea" : "noIdea")}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
