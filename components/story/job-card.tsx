import { BookOpen, Hammer, Hand } from "lucide-react";
import { useTranslations } from "next-intl";
import { JOB_ART } from "@/components/art/cast";
import type { JobScene } from "@/lib/story/format";

/** A job the student may never have seen: someone doing it, what it is, who did it in the story, and how to try it. */
export function JobCard({ scene, texts }: { scene: JobScene; texts: Record<string, string> }) {
  const t = useTranslations("player");
  const Picture = JOB_ART[scene.job];
  const lines = [
    { label: t("jobWork"), text: scene.work.text, Icon: Hammer, colour: "text-teal" },
    { label: t("jobLike"), text: scene.like.text, Icon: BookOpen, colour: "text-violet" },
    { label: t("jobStart"), text: scene.start.text, Icon: Hand, colour: "text-amber" },
  ];
  return (
    <section aria-labelledby="job" className="overflow-hidden rounded-card border border-teal/40 bg-surface shadow-glow-teal transition-[opacity,transform] duration-200 ease-out starting:translate-y-2 starting:opacity-0 sm:flex">
      <Picture className="block h-[max(7rem,18dvh)] w-full sm:h-auto sm:w-1/2" />
      <div className="flex flex-col gap-1.5 px-4 py-2.5 sm:w-1/2 sm:justify-center sm:gap-4 sm:p-6">
        <div>
          {/* Phones need the height for the Next button. */}
          <p className="text-sm font-semibold text-teal max-sm:sr-only">{t("jobMeet")}</p>
          <h2 id="job" className="text-xl font-bold sm:text-2xl">{texts[scene.title.text]}</h2>
        </div>
        <ul className="flex flex-col gap-1.5 sm:gap-4">
          {lines.map(({ label, text, Icon, colour }) => (
            <li key={label} className="flex items-start gap-3">
              <Icon className={`mt-1 size-5 shrink-0 ${colour}`} aria-hidden="true" />
              <div>
                <p className={`text-sm font-bold ${colour}`}>{label}</p>
                <p className="leading-snug font-semibold">{texts[text]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
