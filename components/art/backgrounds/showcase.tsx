import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** The stage at the Gaon Innovators showcase: two spotlights, a big screen with the crystal, the audience below on the right. */
export function Showcase(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.dusk} />
      {/* curtain */}
      <path d="M0 0h150q-10 190-60 330H0z" fill={c.magentaShade} />
      <path d="M30 0q4 180-14 330M72 0q0 180-24 330M112 0q-4 180-38 330" stroke={c.plum} strokeWidth="8" />
      <path d="M650 0h150v300h-96Q660 170 650 0z" fill={c.magentaShade} />
      <path d="M690 0q6 160 30 300M730 0q4 160 20 300M768 0q2 160 8 300" stroke={c.plum} strokeWidth="8" />

      {/* screen */}
      <path d="M180 62h440v196H180z" fill={c.indigoShade} />
      <path d="M180 62h440v196H180z" stroke={c.indigoEdge} strokeWidth="5" />
      <path d="M180 258l150-90 90 54 70-38 130 74z" fill={c.violetShade} />
      <g transform="translate(112 0)">
        <path d="M260 86l34 40-34 60-34-60z" fill={c.teal} />
        <path d="M260 86l34 40-34 60z" fill={c.tealShade} />
        <path d="M226 126h68M260 86l-12 40 12 60 12-60zM260 86l34 40-34 60-34-60z" stroke={c.tealEdge} strokeWidth="2.5" />
      </g>
      {/* marigolds over the stage */}
      <path d="M150 24q62 44 125 0 62 44 125 0 62 44 125 0 62 44 125 0" stroke={c.amber} strokeWidth="13" strokeDasharray="0 14" />

      {/* light from above */}
      <path d="M206 0h44l150 346H110z" fill={c.amberEdge} opacity=".16" />
      <path d="M204 0h48l-6 18h-36z" fill={c.ink} />
      <path d="M548 0h48l-6 18h-36z" fill={c.ink} />

      {/* stage */}
      <path d="M0 322h800v128H0z" fill={c.sand} />
      <path d="M0 322h800" stroke={c.amberEdge} strokeWidth="5" />
      <path d="M0 352h800M0 388h800M130 322l-40 128M290 322l-20 128M450 322v128" stroke={c.sandShade} strokeWidth="2.5" />
      <ellipse cx="262" cy="418" rx="130" ry="20" fill={c.amberEdge} opacity=".55" />
      {/* microphone */}
      <path d="M404 424V268M384 426h40" stroke={c.ink} strokeWidth="6" />
      <path d="M404 262l-12-12" stroke={c.ink} strokeWidth="17" />
      <path d="M394 252l-5-5" stroke={c.whiteShade} strokeWidth="15" />

      {/* audience, seen from behind */}
      <path d="M470 450q6-84 60-88h270v88z" fill={c.night} />
      <path d="M560 386v-8M644 382v-8M728 386v-8" stroke={c.violet} strokeWidth="58" />
      <path d="M560 352h0M644 348h0M728 352h0" stroke={c.hair} strokeWidth="46" />
      <path d="M510 440v-8M602 436v-8M690 440v-8M776 436v-8" stroke={c.tealShade} strokeWidth="66" />
      <path d="M510 398h0M602 394h0M690 398h0M776 394h0" stroke={c.ink} strokeWidth="52" />
      <path d="M492 386q6-12 18-13M584 382q6-12 18-13M672 386q6-12 18-13M544 342q6-10 16-11M628 338q6-10 16-11M712 342q6-10 16-11" stroke={c.hairEdge} strokeWidth="2.5" />
      {/* a raised hand with a question */}
      <path d="M640 430L654 366" stroke={c.tealShade} strokeWidth="17" />
      <path d="M656 352h0" stroke={c.sand} strokeWidth="19" />
    </Art>
  );
}
