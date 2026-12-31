import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Neha Di, about 26, works at the incubator: short bob, round glasses, magenta kurti with jeans, ID card. */
export function NehaDi({ pose = "idle", ...props }: CharacterProps) {
  const happy = pose === "happy";
  const tone = skin.light;
  return (
    <Art viewBox={frame(22)} {...props}>
      {/* back of the bob */}
      <path d="M58 122C44 60 60 18 102 18s56 42 42 104q-10 6-20 2H78q-10 4-20-2z" fill={c.ink} />
      <Legs tall={22} fill={c.indigo} shade={c.indigoShade} edge={c.indigoEdge} shoe={c.white} shoeShade={c.whiteShade} sole={c.amber} />
      <Arm far at={happy ? "up" : "down"} tone={tone} sleeve={c.magentaShade} />
      <Neck tone={tone} />
      <path d="M70 138c8-7 16-10 19-10l11 18 11-18c4 0 12 3 19 10-2 20-3 32-1 44l5 58c-22 7-46 7-68 0l5-58c2-12 1-24-1-44z" fill={c.magenta} />
      <path d="M111 128c4 0 12 3 19 10-2 20-3 32-1 44l5 58c-7 2-14 4-22 5 4-36 3-68-6-107z" fill={c.magentaShade} />
      <path d="M67 232q33 9 66 0" stroke={c.magentaEdge} strokeWidth="3" />
      {/* ID card */}
      <path d="M86 130l14 46 14-46" stroke={c.teal} strokeWidth="4" />
      <path d="M88 176h24v30H88z" fill={c.white} />
      <path d="M100 185h0" stroke={c.violet} strokeWidth="9" />
      <path d="M93 197h14M93 202h9" stroke={c.whiteDeep} strokeWidth="2" />
      <Arm at={happy ? "open" : "down"} tone={tone} sleeve={c.magenta} edge={c.magentaEdge} />
      <Head tone={tone} />
      <path d="M58 100C46 46 66 20 102 20c36 0 50 28 40 76-4-18-10-36-24-48-14 12-34 18-50 20-5 10-7 20-10 32z" fill={c.ink} />
      <path d="M62 64c3-18 13-28 28-33M118 48q-4-10-12-14M141 70q0-18-10-30" stroke={c.hairEdge} strokeWidth="2.5" />
      <Face pose={pose} tone={tone} lashes />
      {/* glasses */}
      <circle cx="91" cy="88" r="12.5" stroke={c.amber} strokeWidth="3" />
      <circle cx="121" cy="88" r="12" stroke={c.amber} strokeWidth="3" />
      <path d="M103 86q3-3 6 0M79 86l-14-2" stroke={c.amber} strokeWidth="3" />
    </Art>
  );
}
