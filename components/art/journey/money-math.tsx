import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Awning, Box, Coins, line, onLeft, Person, Tile, tone } from "./iso";

/** Chapter 3: a stall, a board where the money is worked out, and growing piles of coins. */
export function MoneyMath(props: ArtProps) {
  return (
    <Tile ground={tone.paved} {...props}>
      <path d={onLeft(0.8, 0.8, 0, 5.6, 5)} fill={c.violetShade} />
      <path d={line([6.4, 0.8, 0], [6.4, 0.8, 5])} stroke={c.amberShade} strokeWidth="4" />
      <Person x={3.4} y={2} shirt={c.coral} skin={skin.mid.base} />
      <Box x={0.8} y={3} w={5.6} d={1.5} h={2} t={tone.indigo} />
      <path d={`${onLeft(4.5, 1.4, 0.5, 1.9, 0.9)}${onLeft(4.5, 3.9, 0.5, 1.9, 0.9)}`} stroke={c.indigoEdge} strokeWidth="1.3" />
      {/* phone covers for sale */}
      <Box x={1.5} y={3.5} z={2} w={0.7} d={0.5} h={1} t={tone.coral} />
      <Box x={2.7} y={3.5} z={2} w={0.7} d={0.5} h={1} t={tone.teal} />
      <Box x={4.7} y={3.5} z={2} w={0.9} d={0.7} h={0.6} t={tone.amber} />
      <path d={`${line([0.8, 3.8, 2], [0.8, 3.8, 4.5])}${line([6.4, 3.8, 2], [6.4, 3.8, 4.5])}`} stroke={c.amberShade} strokeWidth="4" />
      <Awning x={0.4} y={0.6} w={6.4} d={3.2} z={4.9} t={tone.teal} stripes={7} />
      {/* the money board on its legs */}
      <path d={`${line([6.3, 6.2, 0], [6.3, 6.2, 2])}${line([9.2, 6.2, 0], [9.2, 6.2, 2])}`} stroke={c.amberShade} strokeWidth="4" />
      <Box x={6} y={5.9} z={1.2} w={3.6} d={0.3} h={4.2} t={tone.amber} />
      <path d={onLeft(6.2, 6.3, 1.5, 3, 3.6)} fill={c.night} />
      <path d={`${line([6.7, 6.2, 4.4], [7.7, 6.2, 4.4])}${line([6.7, 6.2, 3.7], [7.5, 6.2, 3.7])}`} stroke={c.white} strokeWidth="2.2" />
      <path d={line([8.2, 6.2, 4.4], [8.9, 6.2, 4.4])} stroke={c.leaf} strokeWidth="2.6" />
      <path d={line([8.2, 6.2, 3.7], [8.9, 6.2, 3.7])} stroke={c.coral} strokeWidth="2.6" />
      <path d={`${line([6.7, 6.2, 2.1], [7.4, 6.2, 2.5], [8, 6.2, 2.3], [8.9, 6.2, 3.1])}`} stroke={c.amber} strokeWidth="2.6" />
      <Coins x={2} y={7.4} n={2} />
      <Coins x={3.7} y={7.8} n={4} />
      <Coins x={5.4} y={8.2} n={7} />
    </Tile>
  );
}
