import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Desk, Monitor } from "./desk";

/** A designer: the app's page with big buttons and pictures, and the colours to choose from. */
export function Designer(props: ArtProps) {
  return (
    <Desk
      {...props}
      wall={c.tealDeep} tone={skin.light} top={c.coral} shade={c.coralShade} edge={c.coralEdge} hand={[166, 158]}
      hair={
        <>
          <path d="M62 62h0M70 44h0M86 32h0M104 28h0M122 34h0M134 50h0" stroke={c.hair} strokeWidth="27" />
          <path d="M58 54q2-9 10-10M80 24q7-5 14-2M114 24q8 0 11 7" stroke={c.hairEdge} strokeWidth="2.5" />
          <circle cx="92" cy="88" r="13" stroke={c.teal} strokeWidth="3.5" />
          <circle cx="121" cy="88" r="12" stroke={c.teal} strokeWidth="3.5" />
          <path d="M104 86q3-3 5 0M79 86l-14-2" stroke={c.teal} strokeWidth="3.5" />
        </>
      }
    >
      <Monitor screen={c.haze} />
      {/* colours */}
      <path d="M224 50h0" stroke={c.coral} strokeWidth="20" />
      <path d="M224 76h0" stroke={c.amber} strokeWidth="20" />
      <path d="M224 102h0" stroke={c.leaf} strokeWidth="20" />
      {/* the page */}
      <path d="M262 38h60v90h-60z" fill={c.white} stroke={c.violet} strokeWidth="3" />
      <path d="M270 46h44v32h-44z" fill={c.skyLight} />
      <path d="M270 78l14-18 10 10 8-8 12 16z" fill={c.leafShade} />
      <path d="M277 92h30" stroke={c.coral} strokeWidth="13" />
      <path d="M277 112h30" stroke={c.leaf} strokeWidth="13" />
      <path d="M258 34h0M326 34h0M258 132h0M326 132h0" stroke={c.violet} strokeWidth="7" strokeLinecap="square" />
      {/* pointer, and round shapes to try */}
      <path d="M312 94l24 10-10 4-4 11z" fill={c.ink} stroke={c.white} strokeWidth="2" />
      <circle cx="354" cy="54" r="11" fill={c.violet} />
      <path d="M344 78h20v18h-20z" fill={c.teal} />
      {/* pencil in his hand */}
      <path d="M164 168l22-38" stroke={c.amber} strokeWidth="8" />
      <path d="M161 174l3-6" stroke={c.ink} strokeWidth="5" />
      <path d="M138 176h54" stroke={c.white} strokeWidth="6" />
    </Desk>
  );
}
