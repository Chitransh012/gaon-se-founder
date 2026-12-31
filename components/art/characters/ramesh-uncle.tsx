import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Ramesh Uncle, about 55, shopkeeper: broad and round, bald on top, big silver moustache, checked shirt. */
export function RameshUncle({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "open" : "down";
  const tone = skin.mid;
  return (
    <Art viewBox={frame(6)} {...props}>
      <Legs tall={6} wide={11} fill={c.violet} shade={c.violetShade} edge={c.violetEdge} shoe={c.amberShade} shoeShade={c.sandShade} />
      <Arm far at={at} out={14} tone={tone} sleeve={c.tealDeep} />
      <Neck tone={tone} />
      <path d="M56 141c10-10 27-13 33-13 5 8 17 8 22 0 6 0 23 3 33 13 12 30 14 56 6 82-32 9-68 9-100 0-8-26-6-52 6-82z" fill={c.tealShade} />
      <path d="M111 128c6 0 23 3 33 13 12 30 14 56 6 82-10 3-20 5-31 6 9-34 6-68-8-101z" fill={c.tealDeep} />
      <path d="M66 134v92M83 129v99M117 130v99M134 134v92M50 160h100M46 182h108M46 204h108" stroke={c.tealEdge} strokeWidth="1.5" opacity=".55" />
      <path d="M100 136v93" stroke={c.tealEdge} strokeWidth="2.5" />
      {/* pocket with a pen */}
      <path d="M115 158h20v20q-10 6-20 0z" fill={c.teal} />
      <path d="M129 150v14" stroke={c.coral} strokeWidth="4" />
      <Arm at={at} out={14} tone={tone} sleeve={c.tealShade} edge={c.tealEdge} />
      <Head tone={tone} />
      <path d="M62 82c-9-12-6-28 8-38-3 10-3 18-3 25zM138 80c7-12 4-26-8-36 3 10 3 18 3 25z" fill={c.silver} />
      <path d="M80 44q10-6 22-5" stroke={c.white} strokeWidth="3" opacity=".5" />
      <Face pose={pose} tone={tone} brow={c.silverShade} />
      <path d="M78 107c4-9 18-13 27-5 8-7 20-4 25 5-7 6-17 6-25 0-9 7-19 6-27 0z" fill={c.silver} />
    </Art>
  );
}
