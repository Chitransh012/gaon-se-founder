import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Dadi, about 75, a neighbour: small, silver hair, round glasses, white sari with a coral border, walking stick. */
export function Dadi({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "open" : "down";
  const tone = skin.mid;
  return (
    <Art viewBox={frame(-14)} {...props}>
      {/* the sari's end, behind her */}
      <path d="M100 16C64 16 50 44 54 80c2 24-4 42-12 60l12 84h92l12-84c-8-18-14-36-12-60 4-36-10-64-46-64z" fill={c.whiteDeep} />
      <Legs tall={-14} wide={2} fill={c.whiteShade} shade={c.whiteDeep} shoe={c.amberShade} shoeShade={c.sandShade} />
      <Arm far at={at} out={5} tone={tone} sleeve={c.coralShade} />
      <Neck tone={tone} />
      {/* sari: lit front, shaded side, border and pleats */}
      <path d="M64 140c9-9 19-12 25-12h22c6 0 16 3 25 12 4 20 4 36 2 50l11 106c-32 9-66 9-98 0l11-106c-2-14-2-30 2-50z" fill={c.white} />
      <path d="M111 128c6 0 16 3 25 12 4 20 4 36 2 50l11 106c-11 3-22 5-33 6 5-60 4-118-5-174z" fill={c.whiteShade} />
      <path d="M52 288q48 14 96 0" stroke={c.coral} strokeWidth="8" />
      <path d="M53 279q47 13 94 0" stroke={c.amber} strokeWidth="2.5" />
      <path d="M90 208l-6 68M104 208v72M118 206l6 70" stroke={c.whiteDeep} strokeWidth="2.5" />
      <Arm at={at} out={5} tone={tone} sleeve={c.coral} edge={c.coralEdge} />
      {/* the fold across her chest */}
      <path d="M60 114q40 32 80 0l12 28q-26 36-70 30-28-8-36-30z" fill={c.white} />
      <path d="M140 114l12 28q-18 26-46 30 22-22 34-58z" fill={c.whiteShade} />
      <path d="M48 146q12 22 36 28 42 4 67-30" stroke={c.coral} strokeWidth="6" />
      <Head tone={tone} />
      <path d="M62 78c4-28 18-42 40-42s34 14 37 40c-8-14-20-22-36-26-14 6-30 14-41 28z" fill={c.silver} />
      <path d="M103 50q16 4 32 18" stroke={c.silverShade} strokeWidth="3" />
      <Face pose={pose} tone={tone} brow={c.silverShade} />
      <path d="M78 100q-4 5-2 10M131 99q4 5 2 9" stroke={tone.shade} strokeWidth="2.5" />
      <circle cx="91" cy="89" r="13" stroke={c.amber} strokeWidth="3" />
      <circle cx="121" cy="89" r="12" stroke={c.amber} strokeWidth="3" />
      <path d="M104 87h5M78 87l-14-3" stroke={c.amber} strokeWidth="3" />
      {/* over her head */}
      <path d="M56 122C42 62 60 14 102 14s58 44 42 108l-10-2c10-44 0-76-32-78-36 0-46 38-34 78z" fill={c.white} />
      <path d="M102 14c42 0 58 44 42 108l-10-2c9-40 2-66-18-75 6-12-2-22-14-31z" fill={c.whiteShade} />
      <path d="M68 119C56 78 68 43 102 42c30 2 41 34 33 77" stroke={c.coral} strokeWidth="4" />
      {/* walking stick in her far hand */}
      <path d={at === "open" ? "M176 334V138q0-12-11-12" : "M140 334V206q0-12 11-12"} stroke={c.amberShade} strokeWidth="7" />
    </Art>
  );
}
