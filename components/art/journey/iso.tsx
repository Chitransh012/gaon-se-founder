// A small kit for the isometric scenes on the student's map. Everything stands on a 10 x 10 tile:
// x runs to the lower right, y to the lower left, z up. The light comes from the left, so the left
// side of a box is lit, the right side is in shade, and the front edges are thin bright lines.
// Draw what is at the back first.
import type { ReactNode } from "react";
import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

const U = 11;
type Point = readonly [x: number, y: number, z: number];
const at = ([x, y, z]: Point): [number, number] => [Math.round((120 + (x - y) * U) * 10) / 10, Math.round((66 + (x + y) * (U / 2) - z * U) * 10) / 10];
/** The SVG path through these points. */
export const line = (...points: Point[]) => `M${points.map((p) => at(p).join(" ")).join("L")}`;
export const face = (...points: Point[]) => `${line(...points)}z`;
/** A rectangle on a wall that faces the lower left (the wall's y), or the lower right (its x). */
export const onLeft = (y: number, x: number, z: number, w: number, h: number) => face([x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]);
export const onRight = (x: number, y: number, z: number, d: number, h: number) => face([x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]);

export interface Tone {
  top: string;
  left: string;
  right: string;
  edge: string;
}
export const tone = {
  violet: { top: c.violetEdge, left: c.violet, right: c.violetShade, edge: c.violetEdge },
  indigo: { top: c.indigoEdge, left: c.indigo, right: c.indigoShade, edge: c.indigoEdge },
  teal: { top: c.tealEdge, left: c.tealShade, right: c.tealDeep, edge: c.tealEdge },
  coral: { top: c.coralEdge, left: c.coral, right: c.coralShade, edge: c.coralEdge },
  amber: { top: c.amberEdge, left: c.amber, right: c.amberShade, edge: c.amberEdge },
  white: { top: c.white, left: c.whiteShade, right: c.whiteDeep, edge: c.white },
  dark: { top: c.ground, left: c.night, right: c.ink, edge: c.hairEdge },
  grass: { top: c.leafShade, left: c.path, right: c.hill, edge: c.leafEdge },
  sand: { top: c.sandShade, left: c.path, right: c.hill, edge: c.amberEdge },
  paved: { top: c.road, left: c.path, right: c.hill, edge: c.indigoEdge },
} satisfies Record<string, Tone>;

export function Box({ x, y, z = 0, w, d, h, t }: { x: number; y: number; z?: number; w: number; d: number; h: number; t: Tone }) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <>
      <path d={onLeft(Y, x, z, w, h)} fill={t.left} />
      <path d={onRight(X, y, z, d, h)} fill={t.right} />
      <path d={face([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={t.top} />
      <path d={`${line([x, Y, Z], [X, Y, Z], [X, y, Z])}${line([X, Y, Z], [X, Y, z])}`} stroke={t.edge} strokeWidth="1.5" />
    </>
  );
}

/** A striped cloth roof on posts, sloping down to the lower left. `z`: its front edge. */
export function Awning({ x, y, w, d, z, t, stripes = 5 }: { x: number; y: number; w: number; d: number; z: number; t: Tone; stripes?: number }) {
  const [X, Y, back] = [x + w, y + d, z + 1.4];
  const s = w / stripes;
  return (
    <>
      <path d={face([X, y, back], [X, Y, z], [X, y, z])} fill={t.right} />
      {Array.from({ length: stripes }, (_, i) => {
        const [a, b] = [x + i * s, x + (i + 1) * s];
        return (
          <g key={i} fill={i % 2 ? c.white : t.left}>
            <path d={face([a, y, back], [b, y, back], [b, Y, z], [a, Y, z])} />
            <path d={onLeft(Y, a, z - 0.6, s, 0.6)} opacity=".8" />
          </g>
        );
      })}
      <path d={line([x, Y, z], [X, Y, z], [X, y, back], [x, y, back])} stroke={t.edge} strokeWidth="1.5" />
    </>
  );
}

/** A small standing person: a round head, a body in one colour, and short legs. */
export function Person({ x, y, shirt, skin, hair = c.hair }: { x: number; y: number; shirt: string; skin: string; hair?: string }) {
  const [px, py] = at([x, y, 0]);
  return (
    <g transform={`translate(${px} ${py})`}>
      <ellipse rx="8" ry="3.5" fill={c.ink} opacity=".35" />
      <path d="M-2.5-1v-7M2.5-1v-7" stroke={c.dusk} strokeWidth="3.5" />
      <path d="M0-11v-7" stroke={shirt} strokeWidth="10.5" />
      <circle cy="-28" r="5.5" fill={skin} />
      <path d="M-5.5-28a5.5 5.5 0 0 1 11 0q-5-4-11 0z" fill={hair} />
    </g>
  );
}

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const [px, py] = at([x, y, 0]);
  return (
    <g transform={`translate(${px} ${py}) scale(${s})`}>
      <path d="M0 0v-18" stroke={c.sandShade} strokeWidth="5" />
      <circle cy="-28" r="14" fill={c.leafShade} />
      <circle cx="-4" cy="-31" r="9.5" fill={c.leaf} />
      <path d="M-12-32a11 11 0 0 1 8-8" stroke={c.leafEdge} strokeWidth="1.5" />
    </g>
  );
}

/** A pile of gold coins. */
export function Coins({ x, y, n }: { x: number; y: number; n: number }) {
  const [px, py] = at([x, y, 0]);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={px} cy={py - 2 - i * 4} rx="8" ry="4" fill={i === n - 1 ? c.amberEdge : c.amber} stroke={c.amberShade} strokeWidth="1.5" />
      ))}
    </>
  );
}

/** The little four-pointed crystals from our logo. */
export const spark = (x: number, y: number, r: number) => `M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z`;

/** The frame of one scene, with the tile it stands on. */
export function Tile({ ground, children, ...props }: ArtProps & { ground: Tone; children: ReactNode }) {
  return (
    <Art viewBox="0 0 240 192" {...props}>
      <Box x={0} y={0} z={-1.1} w={10} d={10} h={1.1} t={ground} />
      {children}
    </Art>
  );
}
