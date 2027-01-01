// Every job picture: a person at a desk on the left, what they make on the right (from x = 196).
import type { ReactNode } from "react";
import { Face, Head, Neck } from "../characters/parts";
import { art as c, type Skin } from "../palette";
import { Art, type ArtProps } from "../svg";

export function Desk({ tone, top, shade, edge, wall, back, hair, hand = [158, 168], lashes, children, ...props }: ArtProps & {
  tone: Skin;
  top: string;
  shade: string;
  edge: string;
  wall: string;
  /** Hair behind the head. */
  back?: ReactNode;
  /** Hair, glasses, a beard: drawn over the head. */
  hair: ReactNode;
  /** Where the hand on the right is. */
  hand?: [number, number];
  lashes?: boolean;
  children: ReactNode;
}) {
  return (
    <Art viewBox="0 0 400 200" {...props}>
      {/* The wall and the desk go on past the edges, so a box of any shape is filled and nobody is cropped. */}
      <path d="M-600-600h1600v800H-600z" fill={wall} />
      <path d="M-600 176h1600v600H-600z" fill={c.amberShade} />
      <path d="M-600 176h1600" stroke={c.amberEdge} strokeWidth="4" />
      {children}
      <g transform="translate(0 6)">
        {back}
        <path d={`M126 148L${(126 + hand[0]) / 2 + 6} ${Math.max(hand[1] - 10, 150)}`} stroke={shade} strokeWidth="21" />
        <path d={`M${(126 + hand[0]) / 2 + 6} ${Math.max(hand[1] - 10, 150)}L${hand[0]} ${hand[1]}`} stroke={tone.shade} strokeWidth="13" />
        <Neck tone={tone} />
        <path d="M67 140c8-9 18-11 22-12 5 8 17 8 22 0 4 1 15 3 22 12l3 28H62z" fill={top} />
        <path d="M111 128c4 1 15 3 22 12l3 28h-24c3-14 2-28-1-40z" fill={shade} />
        <path d="M74 148L60 168" stroke={top} strokeWidth="22" />
        <path d="M66 142L53 162" stroke={edge} strokeWidth="2" />
        <path d="M64 170h22" stroke={tone.base} strokeWidth="13" />
        <Head tone={tone} />
        {hair}
        <Face pose="idle" tone={tone} lashes={lashes} />
      </g>
    </Art>
  );
}

/** A computer screen on the desk; draw inside x 206 to 376, y 32 to 132. */
export function Monitor({ screen }: { screen: string }) {
  return (
    <>
      <path d="M282 140h20v34h-20z" fill={c.whiteDeep} />
      <path d="M262 174h60" stroke={c.whiteShade} strokeWidth="6" />
      <path d="M198 24h186v116H198z" fill={c.ink} stroke={c.whiteShade} strokeWidth="4" strokeLinejoin="round" />
      <path d="M206 32h170v100H206z" fill={screen} />
    </>
  );
}
