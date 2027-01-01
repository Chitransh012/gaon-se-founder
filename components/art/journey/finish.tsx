import { art as c } from "../palette";
import type { ArtProps } from "../svg";
import { Box, line, onLeft, spark, Tile, tone } from "./iso";

/** The finish: a certificate on a pedestal. */
export function Finish(props: ArtProps) {
  return (
    <Tile ground={tone.dark} {...props}>
      <Box x={1} y={1} w={8} d={8} h={0.7} t={tone.indigo} />
      <Box x={2.2} y={2.2} z={0.7} w={5.6} d={5.6} h={0.7} t={tone.violet} />
      <Box x={3.2} y={3.5} z={1.4} w={3.6} d={3} h={1.4} t={tone.teal} />
      {/* the certificate in its frame */}
      <Box x={2} y={4.8} z={2.8} w={6} d={0.4} h={4.6} t={tone.amber} />
      <path d={onLeft(5.2, 2.35, 3.15, 5.3, 3.9)} fill={c.white} />
      <path d={onLeft(5.2, 2.65, 3.45, 4.7, 3.3)} stroke={c.violet} strokeWidth="1.3" />
      <path d={line([3.5, 5.2, 6], [6.5, 5.2, 6])} stroke={c.coral} strokeWidth="3.5" />
      <path d={`${line([3.2, 5.2, 5.2], [6.8, 5.2, 5.2])}${line([3.2, 5.2, 4.6], [5.5, 5.2, 4.6])}${line([3.2, 5.2, 4], [5, 5.2, 4])}`} stroke={c.whiteDeep} strokeWidth="1.8" />
      <path d="M136 96l-4 17 7-3 6 7 1-19z" fill={c.coralShade} />
      <circle cx="141" cy="94" r="8.5" fill={c.amber} stroke={c.amberEdge} strokeWidth="1.5" />
      <path d={spark(141, 94, 6)} fill={c.white} />
      <path d={`${spark(48, 60, 8)}${spark(196, 66, 9)}${spark(176, 34, 5)}${spark(66, 34, 5)}`} fill={c.amber} />
    </Tile>
  );
}
