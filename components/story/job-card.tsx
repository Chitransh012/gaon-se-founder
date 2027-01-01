import { BookOpen, Hammer, Hand } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { JOB_ART } from "@/components/art/cast";
import type { JobScene } from "@/lib/story/format";
import { Spoken } from "./spoken";

/** A job the student may never have seen: someone doing it, what it is, who did it in the story, and how to try it. `listen`: the button that reads it again. */
export function JobCard({ scene, texts, listen }: { scene: JobScene; texts: Record<string, string>; listen: ReactNode }) {
  const t = useTranslations("player");
  const Picture = JOB_ART[scene.job];
  const lines = [
    { label: t("jobWork"), line: scene.work, Icon: Hammer, colour: "text-teal" },
    { label: t("jobLike"), line: scene.like, Icon: BookOpen, colour: "text-violet" },
    { label: t("jobStart"), line: scene.start, Icon: Hand, colour: "text-amber" },
  ];
  return (
    <section aria-labelledby="job" className="overflow-hidden rounded-card border border-teal/40 bg-surface shadow-glow-teal transition-[opacity,transform] duration-200 ease-out starting:translate-y-2 starting:opacity-0 sm:flex">
      <Picture className="block h-[max(7rem,18dvh)] w-full sm:h-auto sm:w-1/2" />
      <div className="flex flex-col gap-1.5 px-4 py-2.5 sm:w-1/2 sm:justify-center sm:gap-4 sm:p-6">
        <div className="relative pr-12">
          {/* Phones need the height for the Next button. */}
          <p className="text-sm font-semibold text-teal max-sm:sr-only">{t("jobMeet")}</p>
          <h2 id="job" className="text-xl font-bold sm:text-2xl"><Spoken text={texts[scene.title.text]} audio={scene.title.audio} /></h2>
          {/* Over the corner: phones have no height to spare. */}
          <div className="absolute top-0.5 -right-2">{listen}</div>
        </div>
        <ul className="flex flex-col gap-1.5 sm:gap-4">
          {lines.map(({ label, line, Icon, colour }) => (
            <li key={label} className="flex items-start gap-3">
              <Icon className={`mt-1 size-5 shrink-0 ${colour}`} aria-hidden="true" />
              <div>
                <p className={`text-sm font-bold ${colour}`}>{label}</p>
                <p className="leading-snug font-semibold"><Spoken text={texts[line.text]} audio={line.audio} /></p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
