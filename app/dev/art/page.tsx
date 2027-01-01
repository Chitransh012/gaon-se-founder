// /dev/art: the story art, for checking its style (see design/DESIGN.md, "Story art").
// Hidden from search engines and switched off in the production environment, like /dev/design.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { POSES } from "@/components/art/svg";
import { Card } from "@/components/ui/card";
import { ArtDemo } from "./art-demo";
import { BACKGROUNDS, CHARACTERS, JOBS, JOURNEY } from "./cast";

export const metadata: Metadata = {
  title: "Story art",
  robots: { index: false, follow: false },
};

export default async function ArtPage() {
  await connection(); // read the environment at request time, not build time
  if (process.env.AMPLIFY_ENVIRONMENT_NAME === "production") notFound();
  return (
    <main id="main" className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Story art</h1>
        <p className="text-text-muted">{CHARACTERS.length} characters with {POSES.length} poses each, {BACKGROUNDS.length} backgrounds. All movement comes from Framer Motion.</p>
      </div>
      <section aria-labelledby="scene" className="flex flex-col gap-3">
        <h2 id="scene" className="text-xl font-semibold">Movements</h2>
        <ArtDemo />
      </section>
      <section aria-labelledby="together" className="flex flex-col gap-3">
        <h2 id="together" className="text-xl font-semibold">Everyone together, at the same scale</h2>
        <Card className="grid grid-cols-5 items-end gap-y-4 sm:grid-cols-10">
          {CHARACTERS.map(({ name, Art }) => <Art key={name} label={name} className="h-auto w-full" />)}
        </Card>
      </section>
      <section aria-labelledby="poses" className="flex flex-col gap-3">
        <h2 id="poses" className="text-xl font-semibold">Poses</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {CHARACTERS.map(({ name, hi, Art }) => (
            <li key={name}>
              <Card className="flex flex-col gap-3">
                <h3 className="text-center font-semibold">{name} / <span lang="hi">{hi}</span></h3>
                <div className="grid grid-cols-3 items-end">
                  {POSES.map((pose) => (
                    <figure key={pose} className="flex flex-col items-center gap-2">
                      <Art pose={pose} label={`${name}, ${pose}`} className="h-auto w-full max-w-44" />
                      <figcaption className="text-sm text-text-muted capitalize">{pose}</figcaption>
                    </figure>
                  ))}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="jobs" className="flex flex-col gap-3">
        <h2 id="jobs" className="text-xl font-semibold">People at work</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {JOBS.map(({ name, Art }) => (
            <li key={name} className="flex flex-col gap-2">
              <Art label={name} className="aspect-[2/1] w-full rounded-card border border-border" />
              <p className="font-semibold">{name}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="journey" className="flex flex-col gap-3">
        <h2 id="journey" className="text-xl font-semibold">The map</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {JOURNEY.map(({ name, Art }) => (
            <li key={name} className="flex flex-col gap-2">
              <Art label={name} className="h-auto w-full" />
              <p className="text-center font-semibold">{name}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="bg" className="flex flex-col gap-3">
        <h2 id="bg" className="text-xl font-semibold">Backgrounds</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {BACKGROUNDS.map(({ name, time, Art }) => (
            <li key={name} className="flex flex-col gap-2">
              <Art label={`${name}, ${time}`} className="aspect-video w-full rounded-card border border-border" />
              <p><span className="font-semibold">{name}</span> <span className="text-text-muted">· {time}</span></p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
