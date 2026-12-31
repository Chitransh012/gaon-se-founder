import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Arjun, 15, Jay's friend: a little shorter and sturdier, curly hair, green cricket jersey, shorts, chappals. */
export function Arjun({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "up" : "down";
  const tone = skin.deep;
  return (
    <Art viewBox={frame(-16)} {...props}>
      <Legs tall={-16} wide={4} fill={tone.base} shade={tone.shade} shoe={tone.base} shoeShade={tone.shade} sole={c.amber} />
      <path d="M78 311l12 10M112 298l10 9" stroke={c.amber} strokeWidth="4" />
      {/* shorts */}
      <path d="M99 208h34l1 58h-31z" fill={c.roadShade} />
      <path d="M66 208h38l-2 62H67z" fill={c.road} />
      <path d="M72 216l1 52" stroke={c.white} strokeWidth="4" />
      <Arm far at={at} out={4} tone={tone} sleeve={c.leafShade} />
      <Neck tone={tone} />
      <path d="M65 138c9-8 20-10 24-10 5 8 17 8 22 0 5 0 16 2 24 10l2 80c-24 6-50 6-74 0z" fill={c.leaf} />
      <path d="M111 128c5 0 16 2 24 10l2 80c-8 2-16 3-24 4 5-32 4-64-2-94z" fill={c.leafShade} />
      <path d="M64 170h72M63.5 180h73" stroke={c.amber} strokeWidth="5" />
      <path d="M89 128q11 16 22 0" stroke={c.white} strokeWidth="4" />
      <Arm at={at} out={4} tone={tone} sleeve={c.leaf} edge={c.leafEdge} />
      <Head tone={tone} />
      {/* curls: each one is a round dot */}
      <path d="M64 66h0M70 48h0M86 36h0M104 32h0M122 38h0M133 52h0M138 68h0M84 52h0M102 48h0M118 54h0" stroke={c.ink} strokeWidth="25" />
      <path d="M60 60q1-8 8-9M80 30q6-5 12-2M112 26q7 0 9 6M128 44q8 1 9 8M96 46q5-6 11-2" stroke={c.hairEdge} strokeWidth="2.5" />
      <Face pose={pose} tone={tone} />
    </Art>
  );
}
