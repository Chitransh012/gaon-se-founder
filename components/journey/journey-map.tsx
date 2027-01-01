// The student's journey: a winding path from the start at the bottom, through the five chapters,
// to the finish at the top. The scenes are drawn on the server: no JavaScript for them.
import { Award, Check, Footprints, Lock, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { CalmLink, LinkPulse } from "@/components/states/calm-link";
import { getTranslations } from "next-intl/server";
import type { ComponentType, ReactNode } from "react";
import { BrokenScreen } from "@/components/art/journey/broken-screen";
import { CityFlight } from "@/components/art/journey/city-flight";
import { Finish } from "@/components/art/journey/finish";
import { FirstCustomer } from "@/components/art/journey/first-customer";
import { GoesWrong } from "@/components/art/journey/goes-wrong";
import { MoneyMath } from "@/components/art/journey/money-math";
import type { ArtProps } from "@/components/art/svg";
import { Reveal } from "@/components/home/reveal";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CHAPTER_COUNT, CHAPTER_KEYS } from "@/lib/chapters";
import { cn } from "@/lib/cn";
import { openChapter } from "@/lib/story/progress";
import type { QuizDone } from "@/lib/quiz/store";
import type { ChapterProgress } from "@/lib/story/store";
import { CurrentScene, ScrollToStop, TravellingLight } from "./motion";
import { pathBetween, STOP_Y, STOPS, stopX, travel } from "./path";

const SCENES: ComponentType<ArtProps>[] = [BrokenScreen, FirstCustomer, MoneyMath, GoesWrong, CityFlight];
const FINISH = STOPS - 1;

/** One stop on the path, with its picture's middle exactly on the path. `at`: 0 is the start. */
function Stop({ at, id, children }: { at: number; id?: string; children: ReactNode }) {
  return (
    <li id={id} className="absolute w-[46%] scroll-mt-20" style={{ left: `${stopX(at) - 23}%`, top: `calc(var(--row) * ${FINISH - at})` }}>
      <Reveal className="flex flex-col items-center gap-1.5 text-center">{children}</Reveal>
    </li>
  );
}

const Picture = ({ children, className }: { children: ReactNode; className?: string }) => (
  // Twice as high as the distance from the row's top to the path.
  <div className={cn("relative flex w-max items-center justify-center", className)} style={{ height: `calc(var(--row) * ${(STOP_Y * 2) / 100})` }}>
    {children}
  </div>
);
/** Locked: darker, but not see-through, or the road would show through it. */
const dimmed = "brightness-[.45] saturate-[.6]";
const scene = "block h-[calc(var(--row)*0.64)] w-auto max-w-none";

export async function JourneyMap({ progress, quiz, planMade }: { progress: ChapterProgress[]; quiz: QuizDone; planMade: boolean }) {
  const t = await getTranslations("map");
  const tc = await getTranslations("chapters");
  const tch = await getTranslations("chapter");
  const current = openChapter(progress.filter((c) => c.completed).map((c) => c.chapter)); // 6: all done
  const allDone = current > CHAPTER_COUNT;
  // The before-quiz comes first, also for students who started before it existed.
  const quizFirst = !quiz.before;
  const finalQuiz = allDone && quiz.before && !quiz.after;
  // The plan is made after the final quiz: a student who left in between finds the way back here.
  const makePlan = quiz.after && !planMade;
  const ended = quiz.after && planMade;

  return (
    <>
      <ol className="relative isolate mx-auto w-full max-w-2xl [--row:200px] md:[--row:256px]" style={{ height: `calc(var(--row) * ${STOPS - 0.12}${quizFirst ? " + 5.5rem" : ""})` }}>
        <Path reached={quizFirst && !progress.length ? 0 : current} />
        <Stop at={0} id={quizFirst ? "now" : undefined}>
          <Picture>
            {quizFirst ? <CurrentScene>{footprints}</CurrentScene> : footprints}
            {quiz.before && <Seal className="border-success bg-success-tint text-success" icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} />}
          </Picture>
          {/* Close to the small circle: it doesn't fill the height of a picture. */}
          <div className="-mt-7 flex w-full flex-col items-center gap-1.5 md:-mt-11">
            {quizFirst ? (
              <QuizCard href="/student/quiz/before" title={t("start")} button={t("startQuiz")} />
            ) : (
              <>
                <h2 className="font-semibold md:text-lg">{t("start")}</h2>
                <Badge tone="success">{t("completed")}</Badge>
              </>
            )}
          </div>
        </Stop>

        {CHAPTER_KEYS.map((key, i) => {
          const n = i + 1;
          const Scene = SCENES[i];
          const row = progress.find((c) => c.chapter === n);
          const done = row?.completed ?? false;
          const now = n === current && !quizFirst;
          const locked = n > current || (n === current && quizFirst);
          const href = `/student/chapter/${n}`;
          const title = (
            <h2 className="flex flex-col">
              <span className={cn("text-sm font-semibold", now ? "text-coral-soft" : "text-text-muted")}>{tch("title", { n })}</span>
              <span className={cn("leading-snug font-semibold text-balance md:text-lg", locked && "text-text-muted")}>{tc(key)}</span>
            </h2>
          );
          return (
            <Stop key={key} at={n} id={now ? "now" : undefined}>
              <Picture>
                {now ? (
                  <CurrentScene>
                    <Link href={href} tabIndex={-1} aria-hidden="true"><Scene className={scene} /><LinkPulse /></Link>
                  </CurrentScene>
                ) : (
                  <Scene className={cn(scene, locked && dimmed)} />
                )}
                {done && <Seal className="border-success bg-success-tint text-success" icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} />}
                {locked && <Seal className="border-border-strong bg-surface text-text-muted" icon={<Lock className="size-4.5" aria-hidden="true" />} />}
              </Picture>

              {now ? (
                <div className="frame-now flex w-full max-w-72 flex-col gap-2.5 rounded-card p-2.5 md:p-4">
                  {title}
                  {row && row.points > 0 && <p className="text-sm font-semibold text-amber">{t("earned", { points: row.points })}</p>}
                  <ButtonLink href={href} variant="primary" size="lg" className="w-full px-2!" icon={<Play className="size-5 fill-current" aria-hidden="true" />}>
                    {t(row ? "continue" : "playNow")}
                  </ButtonLink>
                </div>
              ) : (
                title
              )}
              {done && (
                <>
                  <Badge tone="success">{t("completed")}</Badge>
                  <p className="text-sm font-semibold text-amber">{t("earned", { points: row!.points })}</p>
                  <CalmLink href={href} className="inline-flex min-h-tap items-center gap-1.5 rounded-control px-3 text-sm font-semibold text-text-muted hover:text-text">
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("again")}
                    <span className="sr-only">: {tc(key)}</span>
                  </CalmLink>
                </>
              )}
              {locked && <p className="text-sm text-balance text-text-muted">{n === current ? t("lockedByQuiz") : t("locked", { n: n - 1 })}</p>}
            </Stop>
          );
        })}

        <Stop at={FINISH} id="finish">
          <Picture>
            {finalQuiz || makePlan ? (
              <CurrentScene><Finish className={scene} /></CurrentScene>
            ) : ended ? (
              <CalmLink href="/student/ending" tabIndex={-1} aria-hidden="true"><Finish className={scene} /></CalmLink>
            ) : (
              <Finish className={cn(scene, dimmed)} />
            )}
            {ended && <Seal className="border-success bg-success-tint text-success" icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} />}
            {!finalQuiz && !quiz.after && <Seal className="border-border-strong bg-surface text-text-muted" icon={<Lock className="size-4.5" aria-hidden="true" />} />}
          </Picture>
          {finalQuiz && <QuizCard href="/student/quiz/after" title={t("finish")} button={t("startQuiz")} />}
          {makePlan && <QuizCard href="/student/ending" title={t("finish")} button={t("makePlan")} />}
          {!finalQuiz && !makePlan && <h2 className={cn("leading-snug font-semibold text-balance md:text-lg", !ended && "text-text-muted")}>{t("finish")}</h2>}
          {ended && (
            <>
              <Badge tone="success">{t("completed")}</Badge>
              <ButtonLink href="/student/ending" variant="teal" icon={<Award className="size-5" aria-hidden="true" />}>{t("seeEnding")}</ButtonLink>
            </>
          )}
          {!finalQuiz && !quiz.after && <p className="text-sm text-balance text-text-muted">{allDone ? t("lockedByQuiz") : t("locked", { n: CHAPTER_COUNT })}</p>}
        </Stop>
      </ol>
      <ScrollToStop id={allDone && !quizFirst ? "finish" : "now"} />
    </>
  );
}

const footprints = (
  <span className="flex size-18 items-center justify-center rounded-full border-2 border-teal bg-info-tint text-teal shadow-glow-teal">
    <Footprints className="size-8" aria-hidden="true" />
  </span>
);

/** The stop where a quiz or the plan waits, like the card of the current chapter. */
const QuizCard = ({ href, title, button }: { href: string; title: string; button: string }) => (
  <div className="frame-now flex w-full max-w-72 flex-col gap-2.5 rounded-card p-2.5 md:p-4">
    <h2 className="leading-snug font-semibold text-balance md:text-lg">{title}</h2>
    <ButtonLink href={href} variant="primary" size="lg" className="w-full px-2!" icon={<Play className="size-5 fill-current" aria-hidden="true" />}>{button}</ButtonLink>
  </div>
);

/** The round mark on the corner of a picture: a tick or a lock. The text below says the same. */
const Seal = ({ icon, className }: { icon: ReactNode; className: string }) => (
  <span aria-hidden="true" className={cn("absolute right-[8%] bottom-[6%] flex size-9 items-center justify-center rounded-full border-2", className)}>{icon}</span>
);

/** The road behind the stops: dim everywhere, glowing up to the stop where the student is. */
function Path({ reached }: { reached: number }) {
  const road = pathBetween(0, FINISH);
  const lit = pathBetween(0, reached);
  const stroke = { vectorEffect: "non-scaling-stroke", strokeLinecap: "round" } as const;
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10" style={{ height: `calc(var(--row) * ${STOPS})` }}>
      <svg viewBox={`0 0 100 ${STOPS * 100}`} preserveAspectRatio="none" fill="none" className="size-full overflow-visible">
        <defs>
          <linearGradient id="journey-light" gradientUnits="userSpaceOnUse" x1="0" y1={STOPS * 100} x2="0" y2="0">
            <stop offset="0" stopColor="#2dd4bf" />
            <stop offset=".35" stopColor="#818cf8" />
            <stop offset=".65" stopColor="#c084fc" />
            <stop offset="1" stopColor="#ff6b4a" />
          </linearGradient>
        </defs>
        <path d={road} {...stroke} stroke="var(--color-border)" strokeWidth="16" />
        <path d={road} {...stroke} stroke="var(--color-surface)" strokeWidth="12" />
        <path d={road} {...stroke} stroke="var(--color-border-strong)" strokeWidth="2" strokeDasharray="7 9" opacity=".7" />
        {reached > 0 && <g data-lit={reached} stroke="url(#journey-light)">
          {/* Wide and faint lines make the glow: a blur filter would be slow on cheap phones. */}
          <path d={lit} {...stroke} strokeWidth="34" opacity=".1" />
          <path d={lit} {...stroke} strokeWidth="24" opacity=".2" />
          <path d={lit} {...stroke} strokeWidth="12" />
          <path d={lit} {...stroke} stroke="#fff" strokeWidth="2.5" opacity=".55" />
        </g>}
      </svg>
      {reached > 0 && <TravellingLight
        points={travel(reached - 1)}
        className="absolute"
        style={{
          left: `${Math.min(stopX(reached - 1), stopX(reached))}%`,
          width: `${Math.abs(stopX(reached) - stopX(reached - 1))}%`,
          top: `calc(var(--row) * ${FINISH - reached + STOP_Y / 100})`,
          height: "var(--row)",
        }}
      />}
    </div>
  );
}
