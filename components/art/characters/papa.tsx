import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Papa, about 45: tall and lean, white kurta-pyjama, coral safa (turban), gamcha, moustache. */
export function Papa({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "open" : "down";
  const tone = skin.deep;
  return (
    <Art viewBox={frame(34)} {...props}>
      <Legs tall={34} fill={c.whiteShade} shade={c.whiteDeep} shoe={c.amberShade} shoeShade={c.sandShade} />
      <Arm far long at={at} tone={tone} sleeve={c.whiteShade} />
      <Neck tone={tone} />
      <path d="M68 139c8-8 18-11 21-11 5 9 17 9 22 0 4 0 13 3 21 11l9 146c-26 8-56 8-82 0z" fill={c.white} />
      <path d="M111 128c4 0 13 3 21 11l9 146c-9 3-18 5-27 6 5-56 4-110-3-163z" fill={c.whiteShade} />
      <path d="M100 137v48M59 278q40 10 82 0" stroke={c.whiteDeep} strokeWidth="2" />
      <path d="M103 148h0M103 160h0M103 172h0" stroke={c.amberShade} strokeWidth="4" />
      <Arm long at={at} tone={tone} sleeve={c.white} />
      {/* gamcha */}
      <path d="M72 137l17-9 4 92-19 2z" fill={c.teal} />
      <path d="M73 206l20-2M73 213l20-2M78 135l3 66" stroke={c.white} strokeWidth="2.5" />
      <Head tone={tone} />
      <Face pose={pose} tone={tone} />
      <path d="M85 106c5-8 14-8 20-3 6-5 14-4 19 2-6 3-13 4-19 1-7 4-14 3-20 0z" fill={c.ink} />
      {/* safa */}
      <path d="M61 62q-15 20-10 50l12 2q-3-26 5-44z" fill={c.coralShade} />
      <path d="M56 76C44 34 70 8 104 8c33 0 48 26 41 66-14-14-30-20-46-20-17 0-32 8-43 22z" fill={c.coral} />
      <path d="M128 14c16 10 22 32 17 60-7-7-15-12-23-15 10-14 12-30 6-45z" fill={c.coralShade} />
      <path d="M56 66q30-34 84-14M58 48q28-30 78-14M70 28q24-16 56-6" stroke={c.coralEdge} strokeWidth="2.5" />
    </Art>
  );
}
