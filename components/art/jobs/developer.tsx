import { art as c, skin } from "../palette";
import type { ArtProps } from "../svg";
import { Desk, Monitor } from "./desk";

/** A software developer: lines of code on the left of her screen, the farmers' app they make on the right. */
export function Developer(props: ArtProps) {
  return (
    <Desk
      {...props}
      wall={c.indigoShade} tone={skin.deep} top={c.teal} shade={c.tealShade} edge={c.tealEdge} lashes
      back={<path d="M66 60Q28 50 34 96q2 26-8 38 26 0 32-26z" fill={c.ink} />}
      hair={
        <>
          <path d="M60 86C48 44 68 19 100 19s50 22 40 60c-4-16-12-26-24-34-14 12-32 16-46 20-5 6-8 13-10 21z" fill={c.ink} />
          <path d="M62 60c3-16 13-26 28-30" stroke={c.hairEdge} strokeWidth="2.5" />
          <path d="M58 58l8 14" stroke={c.coral} strokeWidth="7" />
        </>
      }
    >
      <Monitor screen={c.night} />
      <path d="M218 46h34M228 76h24M228 106h40" stroke={c.teal} strokeWidth="6" />
      <path d="M262 46h18M228 61h48M262 76h20" stroke={c.amber} strokeWidth="6" />
      <path d="M228 91h16M218 121h22" stroke={c.coral} strokeWidth="6" />
      <path d="M254 91h28" stroke={c.indigoEdge} strokeWidth="6" />
      {/* the app: weather and a healthy plant */}
      <path d="M306 38h52q5 0 5 5v78q0 5-5 5h-52q-5 0-5-5V43q0-5 5-5z" fill={c.white} />
      <path d="M307 46h50v46h-50z" fill={c.sky} />
      <circle cx="345" cy="58" r="7" fill={c.amber} />
      <path d="M307 84h50v10h-50z" fill={c.sandShade} />
      <path d="M330 84V66M330 74q-12 0-13-11 12 0 13 11zM330 68q12-1 13-12-12 1-13 12z" stroke={c.leafShade} strokeWidth="3" fill={c.leaf} />
      <path d="M314 106h36" stroke={c.leaf} strokeWidth="11" />
      <path d="M150 174h46" stroke={c.whiteShade} strokeWidth="7" />
    </Desk>
  );
}
