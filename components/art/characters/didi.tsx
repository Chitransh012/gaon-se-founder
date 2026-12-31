import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Didi, about 20, Jay's older sister: amber kurta, coral dupatta, one long plait with a ribbon. */
export function Didi({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "up" : "down";
  const tone = skin.mid;
  return (
    <Art viewBox={frame(12)} {...props}>
      <Legs tall={12} fill={c.coral} shade={c.coralShade} edge={c.coralEdge} shoe={c.violet} shoeShade={c.violetShade} />
      {/* end of the dupatta, behind her */}
      <path d="M122 136l16 4 8 118-18 2z" fill={c.coralShade} />
      <Arm far at={at} tone={tone} sleeve={c.amberShade} />
      <Neck tone={tone} />
      <path d="M71 138c8-7 15-10 18-10 5 10 17 10 22 0 4 0 11 3 18 10-3 20-4 34-2 48l13 88c-26 8-54 8-80 0l13-88c2-14 1-28-2-48z" fill={c.amber} />
      <path d="M111 128c4 0 11 3 18 10-3 20-4 34-2 48l13 88c-9 3-18 5-27 6 4-54 4-104-2-152z" fill={c.amberShade} />
      <path d="M63 266q37 11 74 0" stroke={c.coral} strokeWidth="5" />
      <path d="M66 254q34 10 68 0" stroke={c.white} strokeWidth="3" strokeDasharray="0 8" />
      {/* dupatta across the front */}
      <path d="M73 136l16-8c8 30 24 52 42 66l-3 18c-28-16-46-42-55-76z" fill={c.coral} />
      <path d="M80 133c10 34 26 56 49 72" stroke={c.coralEdge} strokeWidth="2" />
      <Arm at={at} tone={tone} sleeve={c.amber} edge={c.amberEdge} />
      <Head tone={tone} />
      <path d="M61 90C48 44 68 20 100 20s51 22 40 66c-3-20-11-34-27-42-11 13-28 20-43 23-6 7-8 14-9 23z" fill={c.hair} />
      <path d="M113 44q-4-12-13-17M60 66c1-18 10-30 26-36" stroke={c.hairEdge} strokeWidth="2.5" />
      <Face pose={pose} tone={tone} lashes />
      <circle cx="106" cy="68" r="2.5" fill={c.coralShade} />
      <circle cx="61" cy="101" r="4" fill={c.amber} />
      {/* plait over the shoulder */}
      <path d="M60 108q-6 34 6 92" stroke={c.hair} strokeWidth="15" strokeDasharray="1 11" />
      <path d="M57 112q-3 32 6 80" stroke={c.hairEdge} strokeWidth="2" strokeDasharray="4 8" />
      <path d="M58 200h15M66 202l-5 16M67 202l6 14" stroke={c.teal} strokeWidth="5" />
    </Art>
  );
}
