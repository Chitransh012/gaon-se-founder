import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Awning, Box, line, onLeft, Person, Tile, tone, Tree } from "./iso";

/** Chapter 2: the chai stall, and people talking while they wait for tea. */
export function FirstCustomer(props: ArtProps) {
  return (
    <Tile ground={tone.sand} {...props}>
      <Tree x={1.3} y={3.6} s={1.15} />
      {/* the stall: back wall with shelves, posts, the seller, the counter */}
      <path d={onLeft(1, 3, 0, 5.8, 5)} fill={c.plum} />
      <path d={`${line([3.3, 1, 3.4], [8.5, 1, 3.4])}`} stroke={c.amberShade} strokeWidth="3" />
      <path d={`${onLeft(1, 4, 3.5, 0.6, 0.8)}${onLeft(1, 5.4, 3.5, 0.6, 0.8)}${onLeft(1, 6.8, 3.5, 0.6, 0.8)}`} fill={c.tealEdge} />
      <path d={line([8.8, 1, 0], [8.8, 1, 5])} stroke={c.amberShade} strokeWidth="4" />
      <Person x={6} y={2.2} shirt={c.magenta} skin={skin.light.base} />
      <Box x={3} y={3.2} w={5.8} d={1.4} h={2} t={tone.teal} />
      <path d={`${onLeft(4.6, 3.5, 0.5, 2, 0.9)}${onLeft(4.6, 6.2, 0.5, 2, 0.9)}`} stroke={c.tealEdge} strokeWidth="1.3" />
      {/* kettle, steam and glasses */}
      <g transform="translate(122 89)">
        <path d="M-9 0q-3-14 9-14t9 14z" fill={c.whiteShade} />
        <path d="M8-5l6-5M-6-13q6-9 12 0" stroke={c.whiteDeep} strokeWidth="2.5" />
        <path d="M-2-22q-4-4 0-8t0-8" stroke={c.white} strokeWidth="2" opacity=".7" />
      </g>
      <path d="M138 99v-6M147 103.5v-6M156 108v-6" stroke={c.amberShade} strokeWidth="5" strokeLinecap="butt" />
      <path d={`${line([3, 4, 2], [3, 4, 4.8])}${line([8.8, 4, 2], [8.8, 4, 4.8])}`} stroke={c.amberShade} strokeWidth="4" />
      <Awning x={2.6} y={0.6} w={6.6} d={3.4} z={5.2} t={tone.coral} stripes={7} />
      <Person x={3} y={7} shirt={c.indigo} skin={skin.mid.base} />
      <Person x={4.9} y={8.3} shirt={c.amber} skin={skin.deep.base} />
      <Person x={7.6} y={6.8} shirt={c.teal} skin={skin.mid.base} hair={c.silver} />
      {/* they talk */}
      <path d="M44 72h26q5 0 5 5v9q0 5-5 5h-4l-5 6-3-6H44q-5 0-5-5v-9q0-5 5-5z" fill={c.white} />
      <path d="M48 81.5h0M57 81.5h0M66 81.5h0" stroke={c.indigoShade} strokeWidth="4.5" />
    </Tile>
  );
}
