import { art as c, skin } from "../palette";
import { Art, type CharacterProps } from "../svg";
import { Arm, Face, frame, Head, Legs, Neck } from "./parts";

/** Salma Aunty, about 50: long violet suit with a printed border, teal dupatta over her hair, bangles. */
export function SalmaAunty({ pose = "idle", ...props }: CharacterProps) {
  const at = pose === "happy" ? "open" : "down";
  const tone = skin.light;
  return (
    <Art viewBox={frame(4)} {...props}>
      {/* dupatta behind her */}
      <path d="M100 14C62 14 48 42 52 78c2 26-6 44-14 62l14 92h98l12-92c-9-18-16-38-14-62 4-36-10-64-48-64z" fill={c.tealDeep} />
      <Legs tall={4} wide={3} fill={c.violetEdge} shade={c.farShade} shoe={c.coral} shoeShade={c.coralShade} />
      <Arm far long at={at} out={7} tone={tone} sleeve={c.violetShade} />
      <Neck tone={tone} />
      <path d="M62 140c9-9 21-12 27-12h22c6 0 18 3 27 12 4 20 4 36 2 50l12 94c-34 9-70 9-104 0l12-94c-2-14-2-30 2-50z" fill={c.violet} />
      <path d="M111 128c6 0 18 3 27 12 4 20 4 36 2 50l12 94c-12 3-24 5-36 6 5-56 5-110-5-162z" fill={c.violetShade} />
      <path d="M49 276q51 14 102 0" stroke={c.amber} strokeWidth="5" />
      <path d="M52 262q48 13 96 0M80 190h0M96 214h0M78 236h0M120 196h0M126 232h0" stroke={c.white} strokeWidth="4" strokeDasharray="0 9" />
      <Arm long at={at} out={7} tone={tone} sleeve={c.violet} edge={c.violetEdge} />
      <path d={at === "open" ? "M29 160l9 9M25 156l9 9M171 160l-9 9" : "M50 200h16M50 206h16M134 200h16"} stroke={c.amber} strokeWidth="3" />
      {/* the front fold, across her chest */}
      <path d="M58 112q42 34 84 0l14 30q-28 38-74 32-30-8-40-32z" fill={c.teal} />
      <path d="M142 112l14 30q-20 28-50 32 24-22 36-62z" fill={c.tealShade} />
      <path d="M56 134q30 30 70 22M62 124q32 24 66 12" stroke={c.tealEdge} strokeWidth="2" />
      <Head tone={tone} />
      <path d="M62 78c4-28 18-42 40-42s34 14 37 40c-8-14-20-22-36-26-14 6-30 14-41 28z" fill={c.hair} />
      <path d="M80 52q8-8 20-10" stroke={c.silver} strokeWidth="3" />
      <Face pose={pose} tone={tone} lashes />
      {/* over her head */}
      <path d="M54 122C40 60 58 12 102 12s60 44 44 110l-10-2c10-44 0-78-34-80-36 0-48 38-36 80z" fill={c.teal} />
      <path d="M102 12c44 0 60 44 44 110l-10-2c9-40 2-68-20-77 6-12-2-22-14-31z" fill={c.tealShade} />
      <path d="M66 119C54 78 66 42 102 41c32 2 43 34 35 78" stroke={c.tealEdge} strokeWidth="2.5" />
    </Art>
  );
}
