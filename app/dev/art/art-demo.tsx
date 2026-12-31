"use client";

import { useState } from "react";
import { Actor } from "@/components/art/actor";
import type { MoveName } from "@/components/art/moves";
import { Button } from "@/components/ui/button";
import { FieldShell, inputClasses } from "@/components/ui/field";
import { BACKGROUNDS, CHARACTERS } from "./cast";

const buttons: { move: MoveName; label: string }[] = [
  { move: "walkIn", label: "Walk in" },
  { move: "walkInRight", label: "From right" },
  { move: "bounce", label: "Bounce" },
  { move: "happy", label: "Happy" },
];

/** Any character in front of any background, with a button for each movement. */
export function ArtDemo() {
  const [who, setWho] = useState(0);
  const [where, setWhere] = useState(0);
  const [play, setPlay] = useState<{ move: MoveName; n: number }>({ move: "still", n: 0 });
  const character = CHARACTERS[who];
  const background = BACKGROUNDS[where];
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FieldShell id="who" label="Character">
          <select id="who" value={who} onChange={(e) => setWho(Number(e.target.value))} className={inputClasses}>
            {CHARACTERS.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}
          </select>
        </FieldShell>
        <FieldShell id="where" label="Background">
          <select id="where" value={where} onChange={(e) => setWhere(Number(e.target.value))} className={inputClasses}>
            {BACKGROUNDS.map((b, i) => <option key={b.name} value={i}>{b.name}</option>)}
          </select>
        </FieldShell>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border sm:aspect-video">
        <background.Art label={background.name} className="absolute inset-0 size-full" />
        <Actor key={play.n} character={character.Art} move={play.move} label={character.name} className="bottom-[5%] left-[26%] w-[24%] sm:left-[32%] sm:w-[19%]" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {buttons.map(({ move, label }) => (
          <Button key={move} variant={play.move === move ? "teal" : "secondary"} className="px-2 sm:px-5" onClick={() => setPlay({ move, n: play.n + 1 })}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
