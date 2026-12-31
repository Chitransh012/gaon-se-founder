import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** A flat rooftop at sunset: kites in the sky, washing on a line, the village's roofs below. */
export function Rooftop(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      <path d="M0 0h800v450H0z" fill={c.plum} />
      <path d="M0 70q400-50 800 0v380H0z" fill={c.rose} />
      <path d="M0 140q400-45 800 0v310H0z" fill={c.coralShade} />
      <path d="M0 200q400-40 800 0v250H0z" fill={c.glow} />
      <path d="M0 252q400-30 800 0v198H0z" fill={c.amberShade} />
      <circle cx="400" cy="250" r="62" fill={c.amberEdge} />
      <path d="M96 108q50-12 96 0M560 88q60-14 124 0M250 60q30-8 64 0" stroke={c.coralEdge} strokeWidth="5" opacity=".6" />

      {/* kites */}
      <path d="M236 92l24 20-14 30-28-18z" fill={c.teal} />
      <path d="M236 92l10 50M218 124l42-12" stroke={c.tealEdge} strokeWidth="2" />
      <path d="M246 142q18 50-14 84t-30 110" stroke={c.white} strokeWidth="1.5" opacity=".7" />
      <path d="M508 48l20 14-10 26-24-13z" fill={c.violet} />
      <path d="M508 48l10 40M494 75l34-13" stroke={c.violetEdge} strokeWidth="2" />
      <path d="M344 118l12 10-7 15-14-9z" fill={c.amber} />

      {/* roofs below, trees between them */}
      <path d="M30 300h0M66 292h0M330 304h0M500 298h0M536 304h0M740 296h0" stroke={c.tealDeep} strokeWidth="54" />
      <path d="M90 276h92v70H90zM216 290h86v60h-86zM388 286h84v64h-84zM574 272h104v78H574z" fill={c.violetShade} />
      <path d="M152 276h30v70h-30zM276 290h26v60h-26zM446 286h26v64h-26zM644 272h34v78h-34z" fill={c.dusk} />
      <path d="M84 276h104M210 290h98M382 286h96M568 272h116" stroke={c.violetEdge} strokeWidth="3" />
      <path d="M106 294h16v16h-16zM234 306h14v14h-14zM404 302h14v14h-14zM596 290h18v18h-18z" fill={c.amber} />

      {/* low wall with holes, then the floor */}
      <path d="M0 324h800v50H0z" fill={c.violet} />
      <path d="M0 318h800v12H0z" fill={c.violetEdge} />
      <path d="M36 338l12 14-12 14-12-14zM116 338l12 14-12 14-12-14zM196 338l12 14-12 14-12-14zM276 338l12 14-12 14-12-14zM356 338l12 14-12 14-12-14zM436 338l12 14-12 14-12-14zM516 338l12 14-12 14-12-14zM596 338l12 14-12 14-12-14zM676 338l12 14-12 14-12-14zM756 338l12 14-12 14-12-14z" fill={c.violetShade} />
      <path d="M0 374h800v76H0z" fill={c.path} />
      <path d="M0 408h800M120 374l-60 76M280 374l-26 76M440 374l8 76M600 374l42 76M740 374l66 76" stroke={c.violetShade} strokeWidth="2" />

      {/* water tank */}
      <path d="M654 392v-20h112v20z" fill={c.sandShade} />
      <path d="M660 374V250q50-22 100 0v124z" fill={c.dusk} />
      <path d="M732 242q16 2 28 8v124h-28z" fill={c.night} />
      <path d="M660 280h100M660 312h100M660 344h100" stroke={c.far} strokeWidth="2" opacity=".6" />
      <path d="M690 242v-10h40v10M660 374V250q34-14 66-9" stroke={c.violetEdge} strokeWidth="3" />

      {/* washing line */}
      <path d="M40 396V206M616 396V206M40 214q290 40 576 0" stroke={c.amberEdge} strokeWidth="3" />
      <path d="M78 219q26 4 52 6l-2 76q-24 2-48-4z" fill={c.teal} />
      <path d="M80 284q24 5 49 4" stroke={c.white} strokeWidth="4" />
      <path d="M526 226l54-7-1 66-50 4z" fill={c.coral} />
      <path d="M544 224l1 64M562 222v64" stroke={c.coralEdge} strokeWidth="3" />
    </Art>
  );
}
