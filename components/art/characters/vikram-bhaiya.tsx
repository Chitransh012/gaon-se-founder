import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Vikram Bhaiya, about 28, young businessman from the city: tallest, indigo blazer, neat beard, smart watch. */
export function VikramBhaiya({ pose = "idle", ...props }: CharacterProps) {
  const happy = pose === "happy";
  const tone = skin.light;
  return (
    <Art viewBox={frame(42)} {...props}>
      <Legs tall={42} fill={c.roadShade} shade={c.dusk} edge={c.far} shoe={c.sandShade} shoeShade={c.rose} sole={c.ink} />
      <Arm far long at={happy ? "up" : "down"} out={3} tone={tone} sleeve={c.indigoShade} />
      <Neck tone={tone} />
      {/* shirt, then the open blazer over it */}
      <path d="M84 130l16 8 16-8 6 92H78z" fill={c.white} />
      <path d="M100 140v80" stroke={c.whiteShade} strokeWidth="2" />
      <path d="M66 139c8-8 19-11 23-11l9 40-6 62c-10 0-19-1-27-4z" fill={c.indigo} />
      <path d="M111 128c4 0 16 3 24 11l1 87c-9 3-18 4-28 4l-6-62z" fill={c.indigoShade} />
      <path d="M89 128l-9 20 8 4-3 8 13 22M111 128l10 20-8 4 3 8-13 22" stroke={c.indigoEdge} strokeWidth="2" />
      <path d="M117 164l12-3v7l-12 2z" fill={c.coral} />
      <Arm long at={happy ? "open" : "down"} out={3} tone={tone} sleeve={c.indigo} edge={c.indigoEdge} />
      <path d={happy ? "M31 154l11 12" : "M55 203h15"} stroke={c.teal} strokeWidth="5" />
      <Head tone={tone} />
      {/* neat beard, then short hair swept to the side */}
      <path d="M62 80c4 8 6 16 14 20 6 0 10-3 16-1 5 3 20 3 26 0 5-2 7 1 10 0 5-5 7-11 10-19 1 14-2 22-8 29-7 10-18 15-30 15s-23-5-30-15c-6-8-9-17-8-29z" fill={c.hair} />
      <path d="M92 106h26v4q-12 10-26 0z" fill={tone.base} />
      <path d="M61 78C52 46 66 24 92 20c24-4 46 4 50 26 2 10 1 20-3 30-3-8-5-14-6-22-22 4-44 0-58-10-6 8-9 20-10 32z" fill={c.hair} />
      <path d="M76 38q28 16 60 8M72 32q12-9 28-8" stroke={c.hairEdge} strokeWidth="2.5" />
      <Face pose={pose} tone={tone} />
    </Art>
  );
}
