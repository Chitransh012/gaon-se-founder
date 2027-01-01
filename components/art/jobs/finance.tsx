import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Desk, Monitor } from "./desk";

/** A finance manager: bars that grow on his screen, a calculator and neat piles of coins. */
export function Finance(props: ArtProps) {
  return (
    <Desk
      {...props}
      wall={c.plum} tone={skin.deep} top={c.white} shade={c.whiteShade} edge={c.indigoEdge}
      hair={
        <>
          <path d="M61 82C50 46 66 22 98 20c30-2 48 18 41 54-5-8-8-14-10-22-18 4-40 2-56-4-6 9-9 22-12 34z" fill={c.ink} />
          <path d="M70 34q14-10 32-8" stroke={c.hairEdge} strokeWidth="2.5" />
          <path d="M92 103q7-7 13-3 7-4 13 3" stroke={c.ink} strokeWidth="5" />
          <path d="M100 134l-5 10 5 24 6-24z" fill={c.indigo} />
        </>
      }
    >
      <Monitor screen={c.night} />
      <path d="M232 118v-16M264 118v-30M296 118v-44" stroke={c.leaf} strokeWidth="18" strokeLinecap="butt" />
      <path d="M328 118v-60" stroke={c.amber} strokeWidth="18" strokeLinecap="butt" />
      <path d="M216 120h140" stroke={c.whiteShade} strokeWidth="3" />
      <path d="M224 86l34-16 34-16 36-14M316 40h13v12" stroke={c.tealEdge} strokeWidth="4" />
      {/* calculator */}
      <path d="M204 176l6-28h34l6 28z" fill={c.indigo} />
      <path d="M215 154h24" stroke={c.leafEdge} strokeWidth="6" />
      <path d="M215 164h26M213 171h30" stroke={c.white} strokeWidth="4" strokeDasharray="0 8" />
      {/* coins */}
      <path d="M338 172h20M338 165h20M338 158h20M338 151h20M368 172h18M368 165h18" stroke={c.amber} strokeWidth="6" />
      <path d="M338 148h20M368 162h18" stroke={c.amberEdge} strokeWidth="2.5" />
    </Desk>
  );
}
