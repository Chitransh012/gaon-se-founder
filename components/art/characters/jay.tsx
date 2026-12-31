import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Jay, 15: messy hair, coral T-shirt with the logo's crystal on it, teal school bag. Faces right. */
export function Jay({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "up" : "down";
  const tone = skin.mid;
  return (
    <Art viewBox={frame()} {...props}>
      {/* bag */}
      <path d="M58 146q0-14 14-14h56q14 0 14 14v58q0 10-10 10H68q-10 0-10-10z" fill={c.tealShade} />
      <path d="M58 196v-50q0-14 14-14" stroke={c.tealEdge} strokeWidth="2" />
      <Legs fill={c.indigo} shade={c.indigoShade} edge={c.indigoEdge} shoe={c.white} shoeShade={c.whiteShade} sole={c.teal} />
      <Arm far at={at} tone={tone} sleeve={c.coralShade} />
      <Neck tone={tone} />
      {/* T-shirt, crystal, bag straps */}
      <path d="M69 138c8-8 17-10 20-10 5 8 17 8 22 0 4 0 13 2 20 10l1 78c-20 6-44 6-64 0z" fill={c.coral} />
      <path d="M111 128c4 0 13 2 20 10l1 78c-7 2-14 3-21 4 5-30 5-60 0-92z" fill={c.coralShade} />
      <path d="M101 160l11 13-11 19-11-19z" fill={c.teal} />
      <path d="M101 160l11 13h-22zM101 173v19" stroke={c.tealEdge} strokeWidth="1.5" />
      <path d="M82 130l-3 82M120 130l4 82" stroke={c.tealShade} strokeWidth="7" />
      <Arm at={at} tone={tone} sleeve={c.coral} edge={c.coralEdge} />
      <Head tone={tone} />
      <path d="M61 82C50 44 68 22 96 20c5-8 13-11 20-9-4 4-5 7-4 10 22 4 33 24 28 55-5-5-7-11-8-18-8 5-16 4-22 0-8 7-22 9-34 5-5 5-7 12-7 20-3-3-6-4-8-1z" fill={c.hair} />
      <path d="M60 64c1-20 13-34 34-37M116 27c10 3 17 10 20 20" stroke={c.hairEdge} strokeWidth="2.5" />
      <Face pose={pose} tone={tone} />
    </Art>
  );
}
