import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Box, face, line, onLeft, onRight, Person, spark, Tile, tone } from "./iso";

/** Chapter 4: Jay's open repair workshop, with the big new shop towering behind it. */
export function GoesWrong(props: ArtProps) {
  return (
    <Tile ground={tone.paved} {...props}>
      {/* the big shop */}
      <Box x={5} y={0.4} w={4.6} d={3.4} h={6.6} t={tone.indigo} />
      <path d={`${onLeft(3.8, 5.4, 3, 1, 1.5)}${onLeft(3.8, 6.8, 3, 1, 1.5)}${onLeft(3.8, 8.2, 3, 1, 1.5)}${onLeft(3.8, 5.4, 0, 3.8, 2.5)}`} fill={c.tealEdge} />
      <path d={`${onRight(9.6, 0.8, 3, 1.1, 1.5)}${onRight(9.6, 2.3, 3, 1.1, 1.5)}${onRight(9.6, 0.8, 0.6, 2.6, 1.8)}`} fill={c.teal} />
      <path d={line([7.3, 3.8, 0], [7.3, 3.8, 2.5])} stroke={c.indigoShade} strokeWidth="2" />
      <path d={onLeft(3.8, 5.2, 5, 4.2, 1.2)} fill={c.coral} />
      <path d={line([5.7, 3.8, 5.6], [8.9, 3.8, 5.6])} stroke={c.white} strokeWidth="3.5" strokeDasharray="6 5" />

      {/* the workshop: two walls and a floor */}
      <path d={face([0.5, 4.4, 0.05], [6.2, 4.4, 0.05], [6.2, 9.6, 0.05], [0.5, 9.6, 0.05])} fill={c.sand} />
      <path d={onRight(0.5, 4.4, 0, 5.2, 4)} fill={c.violetShade} />
      <path d={onLeft(4.4, 0.5, 0, 5.7, 4)} fill={c.violet} />
      <path d={`${line([0.5, 9.6, 0], [0.5, 9.6, 4], [0.5, 4.4, 4], [6.2, 4.4, 4], [6.2, 4.4, 0])}`} stroke={c.violetEdge} strokeWidth="2.5" />
      {/* tools on the wall */}
      <path d={line([1.5, 4.4, 3.3], [1.5, 4.4, 2.1])} stroke={c.coral} strokeWidth="3.5" />
      <path d={line([2.3, 4.4, 3.3], [2.3, 4.4, 2.1])} stroke={c.amber} strokeWidth="3.5" />
      <path d={`${line([3.1, 4.4, 2.1], [3.1, 4.4, 3.2])}${line([2.9, 4.4, 3.3], [3.3, 4.4, 3.3])}`} stroke={c.whiteShade} strokeWidth="3.5" />
      <path d={onLeft(4.4, 4.1, 1.9, 1.5, 1.5)} fill={c.ink} />
      <path d={line([4.3, 4.4, 2.3], [4.7, 4.4, 2.8], [5, 4.4, 2.5], [5.4, 4.4, 3.1])} stroke={c.leaf} strokeWidth="2" />
      <path d={`${line([0.5, 5.4, 2.2], [0.5, 8.6, 2.2])}`} stroke={c.amberShade} strokeWidth="3" />
      <path d={`${onRight(0.5, 5.7, 2.3, 0.7, 0.9)}${onRight(0.5, 7.7, 2.3, 0.7, 0.9)}`} fill={c.teal} />
      <path d={onRight(0.5, 6.7, 2.3, 0.7, 0.9)} fill={c.coral} />
      <Person x={3.1} y={5.9} shirt={c.teal} skin={skin.mid.base} />
      {/* bench with an open phone and a lamp */}
      <Box x={1.7} y={6.9} w={3.8} d={1.5} h={1.4} t={tone.amber} />
      <path d={face([2.7, 7.3, 1.45], [4, 7.3, 1.45], [4, 8, 1.45], [2.7, 8, 1.45])} fill={c.ink} />
      <path d={face([2.9, 7.4, 1.5], [3.8, 7.4, 1.5], [3.8, 7.9, 1.5], [2.9, 7.9, 1.5])} fill={c.teal} />
      <path d={line([4.4, 7.9, 1.5], [5.2, 7.4, 1.5])} stroke={c.coral} strokeWidth="3" />
      <path d={spark(103, 108, 7)} fill={c.amberEdge} />
      <Box x={7.2} y={7.3} w={1.4} d={1.2} h={1} t={tone.coral} />
      <path d={onLeft(8.5, 7.7, 0.3, 0.4, 0.4)} fill={c.white} />
    </Tile>
  );
}
