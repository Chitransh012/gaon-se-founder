import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** The incubator office in the city: big window, idea board, desk with laptops, the logo's crystal. */
export function Incubator(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      {/* room */}
      <path d="M0 0h800v450H0z" fill={c.haze} />
      <path d="M560 0h240v340H560z" fill={c.violet} />
      <path d="M0 340h800v110H0z" fill={c.sand} />
      <path d="M0 340h800" stroke={c.white} strokeWidth="6" />
      <path d="M0 376h800M0 414h800M120 340v36M320 340v36M520 340v36M720 340v36M220 376v38M420 376v38M620 376v38" stroke={c.sandShade} strokeWidth="2" opacity=".6" />
      {/* round rug */}
      <ellipse cx="330" cy="408" rx="200" ry="26" fill={c.tealShade} />
      <ellipse cx="330" cy="408" rx="176" ry="20" stroke={c.tealEdge} strokeWidth="2.5" />

      {/* window over the city */}
      <path d="M36 70h224v178H36z" fill={c.skyLight} />
      <path d="M36 248v-60h34v-44h36v64h30v-34l16-14 16 14v20h28v-50h32v36h32v68z" fill={c.far} />
      <path d="M92 144h14v104H92zM152 160l16 14v74h-16zM212 144h16v104h-16z" fill={c.farShade} />
      <path d="M36 70h224v178H36zM148 70v178M36 158h224" stroke={c.white} strokeWidth="7" />
      <path d="M28 252h240" stroke={c.violetEdge} strokeWidth="8" />

      {/* idea board with notes */}
      <path d="M304 82h216v144H304z" fill={c.white} />
      <path d="M304 82h216v144H304z" stroke={c.indigoShade} strokeWidth="6" />
      <path d="M322 100h32v30h-32zM322 178h32v30h-32z" fill={c.amber} />
      <path d="M322 139h32v30h-32zM470 178h32v30h-32z" fill={c.coral} />
      <path d="M470 100h32v30h-32z" fill={c.teal} />
      <path d="M470 139h32v30h-32z" fill={c.violet} />
      {/* bulb drawn on it */}
      <path d="M402 170q-20-14-20-34a30 30 0 0 1 60 0q0 20-20 34z" fill={c.amberEdge} />
      <path d="M402 170q-20-14-20-34a30 30 0 0 1 60 0q0 20-20 34zM403 180h18M406 188h12M404 142l8 8 8-8" stroke={c.amberShade} strokeWidth="4" />

      {/* crystal on the violet wall */}
      <path d="M680 70l34 40-34 60-34-60z" fill={c.teal} />
      <path d="M680 70l34 40-34 60z" fill={c.tealShade} />
      <path d="M646 110h68M680 70l-12 40 12 60 12-60zM680 70l34 40-34 60-34-60z" stroke={c.tealEdge} strokeWidth="2.5" />

      {/* hanging lamps */}
      <path d="M284 0v34M540 0v34" stroke={c.violetShade} strokeWidth="3" />
      <path d="M262 56q0-24 22-24t22 24zM518 56q0-24 22-24t22 24z" fill={c.coral} />
      <path d="M270 58h28M526 58h28" stroke={c.amberEdge} strokeWidth="6" />

      {/* desk, laptops, mug */}
      <path d="M552 300v92M764 300v92" stroke={c.indigoShade} strokeWidth="9" />
      <path d="M530 288h256v14H530z" fill={c.amber} />
      <path d="M530 288h256" stroke={c.amberEdge} strokeWidth="3" />
      <path d="M572 286l-10-46h64l10 46z" fill={c.indigoShade} />
      <path d="M580 278l-7-30h46l7 30z" fill={c.tealEdge} />
      <path d="M690 286l10-46h64l-10 46z" fill={c.dusk} />
      <path d="M700 278l7-30h46l-7 30z" fill={c.leafEdge} />
      <path d="M566 286h76M684 286h76" stroke={c.whiteDeep} strokeWidth="5" />
      <path d="M654 286v-20h18v20z" fill={c.coral} />
      <path d="M672 270q8 4 0 10" stroke={c.coral} strokeWidth="4" />
      {/* chairs */}
      <path d="M612 340h52v-34h-52zM638 340v44M618 392l20-14 20 14" stroke={c.teal} strokeWidth="6" fill={c.tealShade} />

      {/* plant */}
      <path d="M26 350q-14-60-34-72M26 350q0-70 10-98M26 350q18-52 44-60" stroke={c.leafShade} strokeWidth="14" />
      <path d="M0 338h54l-8 50H8z" fill={c.coral} />
      <path d="M0 338h54" stroke={c.coralEdge} strokeWidth="5" />
    </Art>
  );
}
