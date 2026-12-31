import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** The village market on a bright morning, with a chai stall on the right. */
export function Market(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.sky} />
      <path d="M0 120q400-60 800 0v330H0z" fill={c.skyLight} />
      <path d="M0 210q400-45 800 0v240H0z" fill={c.haze} />
      <circle cx="330" cy="120" r="34" fill={c.amberEdge} />
      <path d="M0 262q160-46 330-14t470-8v110H0z" fill={c.far} />
      <path d="M356 256h0M384 248h0M412 258h0M440 262h0" stroke={c.leafShade} strokeWidth="44" />

      {/* two far shops */}
      <path d="M0 196h112v140H0zM112 214h116v122H112z" fill={c.violet} />
      <path d="M78 196h34v140H78zM196 214h32v122h-32z" fill={c.violetShade} />
      <path d="M10 336v-70q26-24 52 0v70zM126 336v-62q28-20 56 0v62z" fill={c.dusk} />
      <path d="M0 196h112M112 214h116M10 336v-70q26-24 52 0v70M126 336v-62q28-20 56 0v62" stroke={c.violetEdge} strokeWidth="2.5" />
      <path d="M-4 238h124l10 22H-4z" fill={c.coral} />
      <path d="M114 254h118l10 20H108z" fill={c.teal} />
      <path d="M8 238l-2 22h20l2-22zM48 238l2 22h20l-4-22zM88 238l6 22h20l-8-22zM136 254l-4 20h20l2-20zM176 254l2 20h20l-4-20z" fill={c.white} />

      {/* ground */}
      <path d="M0 326q400-16 800 0v124H0z" fill={c.sand} />
      <path d="M0 392q300-40 800 10v48H0z" fill={c.sandShade} opacity=".45" />

      {/* vegetable cart */}
      <path d="M58 326h134l-10 26H68z" fill={c.amberShade} />
      <path d="M58 326h134" stroke={c.amberEdge} strokeWidth="3" />
      <path d="M74 320h0M92 316h0M108 320h0" stroke={c.coral} strokeWidth="19" />
      <path d="M126 319h0M143 315h0" stroke={c.leaf} strokeWidth="21" />
      <path d="M163 320h0M178 320h0" stroke={c.violet} strokeWidth="17" />
      <circle cx="88" cy="366" r="15" stroke={c.dusk} strokeWidth="5" />
      <circle cx="162" cy="366" r="15" stroke={c.dusk} strokeWidth="5" />

      {/* paper flags across the lane */}
      <path d="M100 150q200 74 420-4" stroke={c.white} strokeWidth="2" />
      <path d="M150 166l22 5-14 20zM258 184l22 1-11 20zM366 182l22-3-9 21z" fill={c.coral} />
      <path d="M204 177l22 3-12 20zM312 186l22-1-11 20zM420 172l22-5-7 21z" fill={c.teal} />

      {/* chai stall: back, posts, striped roof */}
      <path d="M516 196h236v150H516z" fill={c.plum} />
      <path d="M516 238h236M516 238" stroke={c.amberShade} strokeWidth="6" />
      <path d="M540 226h0M566 226h0M592 226h0" stroke={c.amber} strokeWidth="19" />
      <path d="M622 234v-18h16v18zM650 234v-24h16v24zM678 234v-18h16v18z" fill={c.tealEdge} />
      <path d="M512 180v196M756 180v196" stroke={c.amberShade} strokeWidth="9" />
      <path d="M508 132h252l28 58H480z" fill={c.coral} />
      <path d="M544 132h36l-6 58h-46zM616 132h36l4 58h-44zM688 132h36l16 58h-46z" fill={c.white} />
      <path d="M480 190h308v8q-19 14-38 0-19 14-39 0-19 14-38 0-20 14-39 0-19 14-38 0-20 14-39 0-19 14-38 0-19 14-39 0z" fill={c.coralShade} />
      <path d="M508 132h252M480 190h308" stroke={c.coralEdge} strokeWidth="3" />
      {/* counter with stove, kettle and glasses */}
      <path d="M492 306h284v82H492z" fill={c.tealShade} />
      <path d="M700 306h76v82h-76z" fill={c.tealDeep} />
      <path d="M486 298h296v12H486z" fill={c.amber} />
      <path d="M520 336h60v26h-60zM610 336h60v26h-60z" stroke={c.tealEdge} strokeWidth="2.5" />
      <path d="M538 286h50v12h-50z" fill={c.ink} />
      <path d="M544 286q-8-34 19-34t19 34z" fill={c.whiteShade} />
      <path d="M582 270l16-14M546 256q17-26 34 0" stroke={c.whiteDeep} strokeWidth="5" />
      <path d="M612 280h12l-2 18h-8zM632 280h12l-2 18h-8zM652 280h12l-2 18h-8z" fill={c.amberShade} />
      <path d="M612 280h12M632 280h12M652 280h12" stroke={c.white} strokeWidth="3" />
      <path d="M700 298v-26h34v26z" fill={c.tealEdge} />
      <path d="M700 272h34" stroke={c.coral} strokeWidth="7" />
      <path d="M560 240q-8-9 0-17t0-17" stroke={c.white} strokeWidth="3" opacity=".7" />
      {/* bench */}
      <path d="M520 402h130M534 404v26M636 404v26" stroke={c.violetShade} strokeWidth="9" />
    </Art>
  );
}
