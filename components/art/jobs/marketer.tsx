import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Desk } from "./desk";

/** A marketer: her megaphone, a video on a big phone, and the hearts and messages that come back. */
export function Marketer(props: ArtProps) {
  return (
    <Desk
      {...props}
      wall={c.violetShade} tone={skin.mid} top={c.amber} shade={c.amberShade} edge={c.amberEdge} hand={[166, 126]} lashes
      back={<path d="M100 14C62 14 48 42 54 84c2 22-2 44-8 62h108c-8-18-10-40-8-62 4-42-10-70-46-70z" fill={c.tealShade} />}
      hair={
        <>
          {/* headscarf */}
          <path d="M54 112C42 54 60 14 101 14s56 38 44 98c-5 12-20 26-45 26s-41-14-46-26zM66 84c0 26 14 42 34 42s36-14 36-42c0-24-12-40-36-40S66 60 66 84z" fillRule="evenodd" fill={c.teal} />
          <path d="M60 62c4-20 16-34 36-38" stroke={c.tealEdge} strokeWidth="2.5" />
        </>
      }
    >
      {/* megaphone */}
      <path d="M160 128l10 24" stroke={c.ink} strokeWidth="9" />
      <path d="M150 112l56-34v66l-56-14z" fill={c.coral} />
      <path d="M150 120l56 8v16l-56-14z" fill={c.coralShade} />
      <path d="M206 76v70" stroke={c.coralEdge} strokeWidth="7" />
      <path d="M220 92l14-8M222 111h16M220 130l14 8" stroke={c.amberEdge} strokeWidth="5" />
      {/* phone with a video about the app */}
      <path d="M262 24h74q8 0 8 8v142h-90V32q0-8 8-8z" fill={c.ink} stroke={c.whiteShade} strokeWidth="3" />
      <path d="M262 38h74v82h-74z" fill={c.sky} />
      <circle cx="320" cy="54" r="8" fill={c.amber} />
      <path d="M262 120v-22q36-16 74 0v22z" fill={c.leaf} />
      <path d="M288 64l26 16-26 16z" fill={c.white} stroke={c.ink} strokeWidth="3" />
      <path d="M272 138h54M272 154h32" stroke={c.whiteShade} strokeWidth="7" />
      {/* hearts and a message */}
      <path d="M368 62q-16-10-12-20 6-8 12 2 6-10 12-2 4 10-12 20z" fill={c.coral} />
      <path d="M366 150q-11-7-8-14 4-6 8 1 4-7 8-1 3 7-8 14z" fill={c.magenta} />
      <path d="M354 84h32v26h-16l-10 9v-9h-6z" fill={c.white} />
      <path d="M362 97h0M370 97h0M378 97h0" stroke={c.violet} strokeWidth="5" />
    </Desk>
  );
}
