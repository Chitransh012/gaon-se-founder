import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** A city street on a bright morning: tall buildings, a metro, shops, trees, an auto-rickshaw, a crossing. */
export function CityStreet(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.sky} />
      <path d="M0 110q400-60 800 0v340H0z" fill={c.skyLight} />
      <path d="M0 210q400-40 800 0v240H0z" fill={c.haze} />
      <circle cx="372" cy="110" r="32" fill={c.amberEdge} />

      {/* far towers */}
      <path d="M232 320V170h46v-34h40v64h34v-40h36v90h40V150l22-18 22 18v70h40v100z" fill={c.far} />
      <path d="M278 136h40v184h-22V136zM352 160h36v160h-16V160zM450 132l22 18v170h-22z" fill={c.farShade} />
      <path d="M232 170h46M278 136h40M352 160h36M428 150l22-18 22 18" stroke={c.white} strokeWidth="2" opacity=".7" />

      {/* metro on its bridge */}
      <path d="M300 300v40M400 300v40M500 300v40" stroke={c.whiteDeep} strokeWidth="14" />
      <path d="M216 290h348v14H216z" fill={c.whiteShade} />
      <path d="M262 288v-28q0-6 6-6h208q20 0 30 34z" fill={c.white} />
      <path d="M262 278h240l4 10H262z" fill={c.magenta} />
      <path d="M274 266h198" stroke={c.indigoShade} strokeWidth="12" strokeDasharray="20 8" strokeLinecap="butt" />
      <path d="M340 254v34M410 254v34" stroke={c.whiteDeep} strokeWidth="2.5" />

      {/* near buildings, left and right */}
      <path d="M0 70h128v270H0z" fill={c.violet} />
      <path d="M94 70h34v270H94z" fill={c.violetShade} />
      <path d="M128 142h92v198h-92z" fill={c.coral} />
      <path d="M190 142h30v198h-30z" fill={c.coralShade} />
      <path d="M560 128h104v212H560z" fill={c.tealShade} />
      <path d="M632 128h32v212h-32z" fill={c.tealDeep} />
      <path d="M664 52h136v288H664z" fill={c.indigo} />
      <path d="M764 52h36v288h-36z" fill={c.indigoShade} />
      <path d="M0 70h128M128 142h92M560 128h104M664 52h136" stroke={c.white} strokeWidth="3" opacity=".8" />
      {/* windows: thick dashes */}
      <path d="M12 104h70M12 144h70M12 184h70M12 224h70" stroke={c.amberEdge} strokeWidth="20" strokeDasharray="14 12" strokeLinecap="butt" />
      <path d="M140 176h42M140 214h42M572 162h50M572 200h50" stroke={c.white} strokeWidth="18" strokeDasharray="14 12" strokeLinecap="butt" />
      <path d="M680 86h74M680 122h74M680 158h74M680 194h74M680 230h74" stroke={c.indigoEdge} strokeWidth="18" strokeDasharray="30 12" strokeLinecap="butt" />

      {/* shops at street level */}
      <path d="M10 340v-68h74v68zM138 340v-62h46v62zM572 340v-66h50v66zM678 340v-66h78v66z" fill={c.dusk} />
      <path d="M0 256h98l8 20H0zM670 258h94l8 20H662z" fill={c.amber} />
      <path d="M130 256h60l6 20h-72zM566 256h62l6 20h-74z" fill={c.white} />

      {/* pavement and road */}
      <path d="M0 334h800v34H0z" fill={c.whiteShade} />
      <path d="M0 366h800v84H0z" fill={c.road} />
      <path d="M0 366h800" stroke={c.white} strokeWidth="4" />
      <path d="M270 380h46l-26 70h-62zM348 380h46l-10 70h-60zM426 380h46l8 70h-60zM504 380h46l24 70h-60z" fill={c.white} opacity=".85" />

      {/* trees and street light */}
      <path d="M242 344v-52M534 344v-52" stroke={c.sandShade} strokeWidth="8" />
      <path d="M230 276h0M254 276h0M242 256h0M522 276h0M546 276h0M534 256h0" stroke={c.leafShade} strokeWidth="38" />
      <path d="M234 250h0M526 250h0" stroke={c.leaf} strokeWidth="24" />
      <path d="M494 344V190q0-16-26-16" stroke={c.violetShade} strokeWidth="6" />
      <path d="M452 174h20" stroke={c.amber} strokeWidth="9" />

      {/* auto-rickshaw: open sides, one small wheel in front */}
      <path d="M630 332l16-38h60v62h-68z" fill={c.dusk} />
      <path d="M676 326h28v32h-28z" fill={c.coral} />
      <path d="M616 332l18-48q4-10 15-10h76q23 0 23 24v40h-44v-40h-56l-16 34z" fill={c.amber} />
      <path d="M627 330l12-32h10l-13 32z" fill={c.skyLight} />
      <path d="M598 376q-6-32 14-46h20q8 10 8 30h52v-28h56v44q0 8-8 8H606q-8 0-8-8z" fill={c.leafShade} />
      <path d="M692 346h56M604 344q4-9 10-12M634 284q4-10 15-10h76" stroke={c.amberEdge} strokeWidth="3" />
      <path d="M604 354h0" stroke={c.amberEdge} strokeWidth="11" />
      <circle cx="616" cy="386" r="10" fill={c.ink} stroke={c.whiteShade} strokeWidth="4" />
      <circle cx="716" cy="384" r="12" fill={c.ink} stroke={c.whiteShade} strokeWidth="4" />
    </Art>
  );
}
