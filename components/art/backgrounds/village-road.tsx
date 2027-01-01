import { Rider } from "../characters/phone-mitra";
import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** One village on the horizon: three houses, a tree and a flag in its own colour. */
function Village({ x, y, flag }: { x: number; y: number; flag: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-58-16h0M62-14h0M44-26h0" stroke={c.leafShade} strokeWidth="34" />
      <path d="M-50 0v-30h36V0zM10 0v-28h38V0z" fill={c.white} />
      <path d="M-26 0v-30h12V0zM36 0v-28h12V0z" fill={c.whiteShade} />
      <path d="M-18 0v-44h34V0z" fill={c.sand} />
      <path d="M6 0v-44h10V0z" fill={c.sandShade} />
      <path d="M-56-28l24-18 24 18zM4-26l25-18 25 18zM-24-42l23-18 23 18z" fill={c.coral} />
      <path d="M-6 0v-18h10V0z" fill={c.violetShade} />
      <path d="M-1-58v-34" stroke={c.violetShade} strokeWidth="3" />
      <path d="M-1-92l26 8-26 9z" fill={flag} />
    </g>
  );
}

/** A road between three villages on a bright morning: mustard fields, and two Phone Mitras cycling away. */
export function VillageRoad(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.sky} />
      <path d="M0 90q400-50 800 0v360H0z" fill={c.skyLight} />
      <path d="M0 170q400-40 800 0v280H0z" fill={c.haze} />
      <circle cx="290" cy="112" r="34" fill={c.amberEdge} />
      <path d="M0 226q120-44 260-10t290-8 250 4v60H0z" fill={c.far} />

      {/* fields, and the three villages */}
      <path d="M0 250q200-34 400-14t400-8v222H0z" fill={c.leaf} />
      <Village x={140} y={246} flag={c.amber} />
      <Village x={412} y={238} flag={c.violet} />
      <Village x={672} y={240} flag={c.teal} />
      <path d="M0 272q200-22 400-10t400-10v60H0z" fill={c.leafShade} />
      <path d="M12 286h776M30 300h740" stroke={c.amber} strokeWidth="6" strokeDasharray="0 15" />

      {/* far road with two riders */}
      <path d="M0 312q400-14 800 0v20q-400-14-800 0z" fill={c.road} />
      <path d="M0 312q400-14 800 0" stroke={c.white} strokeWidth="2" opacity=".7" />
      <g transform="translate(354 232) scale(.27)"><Rider look="boy" /></g>
      <g transform="translate(424 230) scale(.27)"><Rider look="friend" /></g>

      {/* grass, then the near road */}
      <path d="M0 330q400-14 800 0v50H0z" fill={c.leaf} />
      <path d="M20 352l6-14 6 14M210 346l6-14 6 14M500 348l6-14 6 14M744 354l6-14 6 14" stroke={c.leafShade} strokeWidth="5" />
      <path d="M0 372q400-12 800 0v78H0z" fill={c.sand} />
      <path d="M0 372q400-12 800 0M40 412h90M250 424h70M470 410h110M660 428h80" stroke={c.sandShade} strokeWidth="4" />

      {/* milestone */}
      <path d="M736 384v-34q16-22 32 0v34z" fill={c.white} />
      <path d="M736 358v-8q16-22 32 0v8z" fill={c.amber} />
      <path d="M744 370h16" stroke={c.ink} strokeWidth="3" />
    </Art>
  );
}
