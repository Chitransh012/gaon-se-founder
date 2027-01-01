import { art as c, skin } from "../palette";
import { Art, type CharacterProps, type Pose } from "../svg";
import { Face, Head, Neck } from "./parts";

const LOOKS = {
  girl: { tone: skin.deep, top: c.magenta, topShade: c.magentaShade, edge: c.magentaEdge, legs: c.indigo, legsShade: c.indigoShade },
  boy: { tone: skin.mid, top: c.amber, topShade: c.amberShade, edge: c.amberEdge, legs: c.road, legsShade: c.roadShade },
  friend: { tone: skin.light, top: c.white, topShade: c.whiteShade, edge: c.indigoEdge, legs: c.coralShade, legsShade: c.plum },
} as const;

/** A young person on a cycle with a teal box for phones behind the seat, 270 x 322. Also drawn small in the village road. */
export function Rider({ look, pose = "happy" }: { look: keyof typeof LOOKS; pose?: Pose }) {
  const { tone, top, topShade, edge, legs, legsShade } = LOOKS[look];
  return (
    <>
      {/* far arm and leg */}
      <path d="M150 146L172 168L188 176" stroke={topShade} strokeWidth="16" />
      <path d="M116 204L152 214L112 254" stroke={legsShade} strokeWidth="20" />
      <path d="M106 258h20" stroke={c.whiteShade} strokeWidth="11" />
      {/* wheels, frame, handlebar */}
      <path d="M62 276h0M210 276h0" stroke={c.coral} strokeWidth="12" />
      <circle cx="62" cy="276" r="40" stroke={c.ink} strokeWidth="8" />
      <circle cx="210" cy="276" r="40" stroke={c.ink} strokeWidth="8" />
      <path d="M62 238v76M24 276h76M35 249l54 54M35 303l54-54M210 238v76M172 276h76M183 249l54 54M183 303l54-54" stroke={c.whiteShade} strokeWidth="1.5" />
      <path d="M62 276L104 214L124 276zM104 214h90M124 276L196 216M188 184L196 216L210 276" stroke={c.coral} strokeWidth="7" />
      <path d="M188 184q-4-8-14-6h-8M90 208h32" stroke={c.ink} strokeWidth="8" />
      {/* box for the phones */}
      <path d="M28 230h76" stroke={c.ink} strokeWidth="5" />
      <path d="M26 176h60v52H26z" fill={c.teal} />
      <path d="M70 176h16v52H70z" fill={c.tealShade} />
      <path d="M26 176h60" stroke={c.tealEdge} strokeWidth="4" />
      <path d="M39 186h18v32H39z" fill={c.white} />
      <path d="M43 191h10v19H43z" fill={c.indigo} />
      {/* near leg and pedal */}
      <path d="M124 276L138 300" stroke={c.whiteShade} strokeWidth="6" />
      <path d="M112 204L162 222L138 284" stroke={legs} strokeWidth="23" />
      <path d="M130 295h24" stroke={c.white} strokeWidth="13" />
      <g transform="translate(28 -4)">
        {look === "girl" && <path d="M60 96q-26 30-30 76" stroke={c.hair} strokeWidth="15" strokeDasharray="1 11" />}
        {look === "girl" && <path d="M29 178h0" stroke={c.teal} strokeWidth="13" />}
        <Neck tone={tone} />
        <path d="M69 139c8-8 16-10 20-11 5 8 17 8 22 0 5 1 14 3 19 11 0 26-14 48-20 70H62c-4-22 1-46 7-70z" fill={top} />
        <path d="M111 128c5 1 14 3 19 11 0 26-14 48-20 70H94c14-26 20-50 17-81z" fill={topShade} />
        <Head tone={tone} />
        {look === "girl"
          ? <path d="M61 92C48 44 68 20 100 20s51 22 40 62c-3-18-11-30-27-38-11 13-28 20-43 23-6 7-8 16-9 25z" fill={c.hair} />
          : <path d="M61 82C50 44 70 20 100 20s46 22 38 54c-4-8-8-14-10-22-18 6-40 4-54 2-6 8-9 18-13 28z" fill={c.hair} />}
        <path d="M62 62c2-16 12-27 27-32" stroke={c.hairEdge} strokeWidth="2.5" />
        <Face pose={pose} tone={tone} lashes={look === "girl"} />
      </g>
      {/* near arm, in front */}
      <path d="M142 176L172 178" stroke={tone.base} strokeWidth="14" />
      <path d="M106 148L142 176" stroke={top} strokeWidth="22" />
      <path d="M104 141L138 166" stroke={edge} strokeWidth="2" />
    </>
  );
}

/** A Phone Mitra, about 19, from a nearby village: collects phones by cycle. Wider than the others, at the same scale. */
export function PhoneMitra({ pose = "idle", ...props }: CharacterProps) {
  return <Art viewBox="0 0 270 322" {...props}><Rider look="girl" pose={pose} /></Art>;
}
