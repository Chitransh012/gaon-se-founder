import { art as c } from "../palette";
import type { ArtProps } from "../svg";
import { Awning, Box, line, onLeft, onRight, spark, Tile, tone, Tree } from "./iso";

/** Chapter 1: a huge phone with a cracked screen, in front of Ramesh Uncle's small shop. */
export function BrokenScreen(props: ArtProps) {
  return (
    <Tile ground={tone.grass} {...props}>
      <Tree x={1.6} y={1.8} />
      <Box x={4.6} y={1.2} w={4.4} d={3} h={4} t={tone.violet} />
      <path d={onLeft(4.2, 5.1, 1.4, 3.4, 2)} fill={c.ink} />
      <path d={`${onLeft(4.2, 5.5, 1.5, 0.6, 1.1)}${onLeft(4.2, 7.5, 1.5, 0.6, 1.1)}`} fill={c.teal} />
      <path d={onLeft(4.2, 6.5, 1.5, 0.6, 1.1)} fill={c.coral} />
      <path d={onRight(9, 2, 0, 1.3, 2.7)} fill={c.dusk} />
      <Box x={4.8} y={4.2} w={4} d={0.8} h={1.3} t={tone.amber} />
      <Awning x={4.3} y={3.2} w={5} d={2.4} z={3.6} t={tone.coral} />
      {/* the phone */}
      <Box x={2.4} y={7.2} w={4} d={0.7} h={7} t={tone.dark} />
      <path d={onLeft(7.9, 2.7, 0.5, 3.4, 5.9)} fill={c.indigo} />
      <path d={onLeft(7.9, 2.7, 0.5, 3.4, 2.6)} fill={c.violet} />
      <path
        d={`${line([4.1, 7.9, 3.8], [2.7, 7.9, 5.6])}${line([4.1, 7.9, 3.8], [4.5, 7.9, 6.4])}${line([4.1, 7.9, 3.8], [6.1, 7.9, 5.1])}${line([4.1, 7.9, 3.8], [6.1, 7.9, 2.4])}${line([4.1, 7.9, 3.8], [4.3, 7.9, 0.5])}${line([4.1, 7.9, 3.8], [2.7, 7.9, 2.7])}${line([3.4, 7.9, 4.7], [4.3, 7.9, 5.1], [5.1, 7.9, 4.5], [5.1, 7.9, 3.1], [4.2, 7.9, 2.2], [3.3, 7.9, 3.2], [3.4, 7.9, 4.7])}`}
        stroke={c.white} strokeWidth="1.8"
      />
      <path d={`${spark(50, 62, 8)}${spark(66, 46, 5)}`} fill={c.amber} />
    </Tile>
  );
}
