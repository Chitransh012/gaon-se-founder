import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** The mela (village fair) at night: giant wheel, striped tents, bangle stall, strings of lights. */
export function Mela(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.ink} />
      <path d="M0 110q400-60 800 0v340H0z" fill={c.night} />
      <path d="M0 220q400-60 800 0v230H0z" fill={c.dusk} />
      <path d="M60 40l5 8-5 8-5-8zM420 30l4 7-4 7-4-7zM560 60l5 8-5 8-5-8zM738 34l4 7-4 7-4-7zM336 84l3 5-3 5-3-5z" fill={c.amberEdge} />
      <path d="M0 320q200-34 400-14t400-4v148H0z" fill={c.hill} />

      {/* giant wheel */}
      <path d="M200 186l-62 156M200 186l62 156" stroke={c.violet} strokeWidth="9" />
      <circle cx="200" cy="186" r="118" stroke={c.violet} strokeWidth="6" />
      <circle cx="200" cy="186" r="118" stroke={c.amber} strokeWidth="7" strokeDasharray="0 23.17" />
      <path d="M200 68v236M82 186h236M117 103l166 166M283 103L117 269" stroke={c.violetEdge} strokeWidth="2.5" />
      <circle cx="200" cy="186" r="17" fill={c.coral} />
      <path d="M184 68h32q0 26-16 26t-16-26zM184 304h32q0 26-16 26t-16-26zM267 103h32q0 26-16 26t-16-26zM101 269h32q0 26-16 26t-16-26z" fill={c.coral} />
      <path d="M66 186h32q0 26-16 26t-16-26zM302 186h32q0 26-16 26t-16-26zM101 103h32q0 26-16 26t-16-26zM267 269h32q0 26-16 26t-16-26z" fill={c.teal} />

      {/* small far tent */}
      <path d="M340 338v-50l54-44 54 44v50z" fill={c.violetShade} />
      <path d="M394 244l-22 94h44zM394 244l54 44v50h-14z" fill={c.violet} />
      <path d="M340 288l54-44 54 44M394 244v-18" stroke={c.violetEdge} strokeWidth="2.5" />
      <path d="M394 224l18 6-18 6z" fill={c.amber} />

      <path d="M0 340q400-20 800 0v110H0z" fill={c.ground} />
      <path d="M0 404q400-34 800 0v46H0z" fill={c.path} />

      {/* big striped tent */}
      <path d="M548 236h212v132H548z" fill={c.coralShade} />
      <path d="M578 236h32v132h-32zM640 236h32v132h-32zM702 236h32v132h-32z" fill={c.white} />
      <path d="M654 130l132 106H522z" fill={c.coral} />
      <path d="M654 130l-68 106h44zM654 130l24 106h46z" fill={c.white} />
      <path d="M522 236h264v6q-16 16-33 0-16 16-33 0-16 16-33 0-16 16-33 0-16 16-33 0-16 16-33 0-16 16-33 0-16 16-33 0z" fill={c.amber} />
      <path d="M522 236l132-106 132 106M654 130v-24" stroke={c.coralEdge} strokeWidth="3" />
      <path d="M654 104l24 8-24 8z" fill={c.teal} />
      <path d="M626 368v-64q28-38 56 0v64z" fill={c.ink} />
      <path d="M626 368v-64q28-38 56 0v64" stroke={c.amberEdge} strokeWidth="3" />

      {/* bangle stall */}
      <path d="M470 330h96v60h-96z" fill={c.tealShade} />
      <path d="M540 330h26v60h-26z" fill={c.tealDeep} />
      <path d="M464 330h108" stroke={c.amber} strokeWidth="8" />
      <path d="M480 296h78M480 296v34M558 296v34" stroke={c.amberShade} strokeWidth="4" />
      <path d="M490 305h0M512 305h0M534 305h0" stroke={c.magenta} strokeWidth="18" />
      <path d="M501 316h0M523 316h0M545 316h0" stroke={c.teal} strokeWidth="18" />
      <path d="M490 305h0M512 305h0M534 305h0M501 316h0M523 316h0M545 316h0" stroke={c.ground} strokeWidth="10" />

      {/* strings of lights */}
      <path d="M0 70q200 90 400 10t400 0M0 150q60 30 90 20M800 120q-50 40-100 30" stroke={c.violet} strokeWidth="2" />
      <path d="M0 74q200 90 400 10t400 0" stroke={c.amber} strokeWidth="10" strokeDasharray="0 34" />
      <path d="M17 82q200 82 392 3t391-8" stroke={c.coral} strokeWidth="8" strokeDasharray="0 34" />
      {/* balloons */}
      <path d="M40 392l-6-74M40 392l12-84M40 392l-22-60" stroke={c.white} strokeWidth="1.5" />
      <path d="M34 304h0" stroke={c.coral} strokeWidth="30" />
      <path d="M56 292h0" stroke={c.teal} strokeWidth="30" />
      <path d="M14 322h0" stroke={c.amber} strokeWidth="28" />
    </Art>
  );
}
