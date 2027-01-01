import { art as c } from "../palette";
import type { ArtProps } from "../svg";
import { Box, face, line, onLeft, onRight, spark, Tile, tone, type Tone, Tree } from "./iso";

/** A tower with rows of lit windows on both sides. */
function Tower({ x, y, w, h, t }: { x: number; y: number; w: number; h: number; t: Tone }) {
  const floors = Array.from({ length: Math.floor((h - 0.6) / 1.1) }, (_, i) => 0.9 + i * 1.1);
  return (
    <>
      <Box x={x} y={y} w={w} d={w} h={h} t={t} />
      <path d={floors.map((z) => onLeft(y + w, x + 0.3, z, w - 0.6, 0.5)).join("")} fill={c.amberEdge} opacity=".9" />
      <path d={floors.map((z) => onRight(x + w, y + 0.3, z, w - 0.6, 0.5)).join("")} fill={c.amber} opacity=".55" />
    </>
  );
}

/** Chapter 5: the towers of the city, and the incubator with a bright crystal on its roof. */
export function CityFlight(props: ArtProps) {
  return (
    <Tile ground={tone.paved} {...props}>
      <Tower x={0.6} y={0.6} w={2.2} h={4.8} t={tone.indigo} />
      <Tower x={3.6} y={0.5} w={2.4} h={6.8} t={tone.violet} />
      <Tower x={7} y={0.7} w={2.2} h={5.3} t={tone.teal} />
      <Tower x={0.5} y={3.8} w={2.2} h={6.5} t={tone.teal} />
      <Tower x={7.2} y={4} w={2.2} h={3.6} t={tone.indigo} />
      <Tower x={0.7} y={7.1} w={2} h={3.4} t={tone.violet} />
      {/* the incubator */}
      <Box x={3.6} y={4} w={2.8} d={2.8} h={2.8} t={tone.white} />
      <path d={`${onLeft(6.8, 3.9, 0.9, 0.9, 1.3)}${onLeft(6.8, 5.2, 0.9, 0.9, 1.3)}`} fill={c.teal} />
      <path d={`${onRight(6.4, 4.3, 0.9, 0.9, 1.3)}${onRight(6.4, 5.6, 0.9, 0.9, 1.3)}`} fill={c.tealShade} />
      <path d="M114 56l11 15-11 15-11-15z" fill={c.amber} />
      <path d="M114 56l11 15-11 15z" fill={c.coral} />
      <path d="M114 56l11 15-11 15-11-15z" stroke={c.amberEdge} strokeWidth="1.5" />
      <path d={`${spark(92, 62, 5)}${spark(138, 58, 6)}`} fill={c.white} />
      {/* the road, a small bus and trees */}
      <path d={face([3.4, 8, 0.02], [10, 8, 0.02], [10, 9.4, 0.02], [3.4, 9.4, 0.02])} fill={c.night} />
      <path d={line([3.7, 8.7, 0.02], [9.7, 8.7, 0.02])} stroke={c.amberEdge} strokeWidth="1.5" strokeDasharray="6 5" />
      <Box x={5.4} y={8.1} z={0.3} w={2.6} d={1} h={1.3} t={tone.coral} />
      <path d={`${onLeft(9.1, 5.7, 0.85, 0.6, 0.5)}${onLeft(9.1, 6.5, 0.85, 0.6, 0.5)}${onLeft(9.1, 7.3, 0.85, 0.5, 0.5)}${onRight(8, 8.2, 0.85, 0.8, 0.5)}`} fill={c.tealEdge} />
      <path d="M95.5 149h0M113 157.5h0" stroke={c.ink} strokeWidth="7" />
      <Tree x={8.7} y={7.3} s={0.6} />
      <Tree x={3.5} y={7.5} s={0.5} />
    </Tile>
  );
}
