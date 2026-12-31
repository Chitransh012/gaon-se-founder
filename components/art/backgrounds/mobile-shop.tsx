import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** A big, bright mobile shop: wall of phones, a repair counter, daylight through the glass door. */
export function MobileShop(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      {/* room: ceiling, wall, floor */}
      <path d="M0 0h800v450H0z" fill={c.haze} />
      <path d="M0 0h800v52H0z" fill={c.far} />
      <path d="M70 18h120l-10 16H60zM340 18h120v16H340zM610 18h120l10 16H620z" fill={c.white} />
      <path d="M0 336h800v114H0z" fill={c.road} />
      <path d="M0 336h800" stroke={c.violetEdge} strokeWidth="4" />
      <path d="M0 384h800M140 336L40 450M300 336l-40 114M470 336l24 114M640 336l100 114" stroke={c.far} strokeWidth="2" opacity=".5" />

      {/* glass door, morning outside */}
      <path d="M22 92h122v244H22z" fill={c.skyLight} />
      <path d="M22 262q60-28 122-6v80H22z" fill={c.sand} />
      <path d="M52 254h0M76 246h0" stroke={c.leafShade} strokeWidth="38" />
      <path d="M22 336V92h122v244M83 92v244" stroke={c.indigoShade} strokeWidth="8" />
      <path d="M36 150l28-34M98 176l34-42M36 176l18-22" stroke={c.white} strokeWidth="4" opacity=".8" />
      <path d="M72 206v32M94 206v32" stroke={c.amber} strokeWidth="5" />

      {/* shelves of phones */}
      <path d="M182 86h316v188H182z" fill={c.violetShade} />
      <path d="M182 86h316" stroke={c.violetEdge} strokeWidth="4" />
      <path d="M182 146h316M182 208h316M182 270h316" stroke={c.amber} strokeWidth="6" />
      <path d="M200 100h20v40h-20zM300 100h20v40h-20zM400 100h20v40h-20zM232 162h20v40h-20zM332 162h20v40h-20zM432 162h20v40h-20zM200 224h20v40h-20zM300 224h20v40h-20zM400 224h20v40h-20z" fill={c.teal} stroke={c.ink} strokeWidth="4" />
      <path d="M232 100h20v40h-20zM332 100h20v40h-20zM432 100h20v40h-20zM264 162h20v40h-20zM364 162h20v40h-20zM464 162h20v40h-20zM232 224h20v40h-20zM332 224h20v40h-20zM432 224h20v40h-20z" fill={c.coral} stroke={c.ink} strokeWidth="4" />
      <path d="M264 100h20v40h-20zM364 100h20v40h-20zM464 100h20v40h-20zM200 162h20v40h-20zM300 162h20v40h-20zM400 162h20v40h-20zM264 224h20v40h-20zM364 224h20v40h-20zM464 224h20v40h-20z" fill={c.white} stroke={c.ink} strokeWidth="4" />

      {/* poster of a big phone */}
      <path d="M548 80h204v136H548z" fill={c.indigo} />
      <path d="M690 80h62v136h-62z" fill={c.indigoShade} />
      <path d="M548 80h204" stroke={c.indigoEdge} strokeWidth="4" />
      <path d="M586 100q0-8 8-8h42q8 0 8 8v96q0 8-8 8h-42q-8 0-8-8z" fill={c.ink} />
      <path d="M593 104h44v84h-44z" fill={c.teal} />
      <path d="M615 118l15 18-15 26-15-26z" fill={c.white} />
      <path d="M612 196h6" stroke={c.white} strokeWidth="3" />
      <path d="M670 124h56M670 144h40M670 164h48" stroke={c.amber} strokeWidth="8" />

      {/* counter with a phone being repaired */}
      <path d="M520 286h260v112H520z" fill={c.tealShade} />
      <path d="M706 286h74v112h-74z" fill={c.tealDeep} />
      <path d="M512 276h276v14H512z" fill={c.white} />
      <path d="M538 308h148v52H538z" fill={c.tealEdge} />
      <path d="M552 318h16v32h-16zM580 318h16v32h-16zM608 318h16v32h-16zM636 318h16v32h-16zM660 318h16v32h-16z" fill={c.indigoShade} />
      <path d="M548 276l6-9h38l6 9z" fill={c.ink} />
      <path d="M612 272l28-12M620 262l14 12" stroke={c.amberShade} strokeWidth="5" />
      <path d="M676 276h28M690 276v-26l22-20" stroke={c.violetShade} strokeWidth="5" />
      <path d="M704 220l22 18-18 8z" fill={c.coral} />
      <path d="M738 276v-34h32v34z" fill={c.violet} />
      <path d="M744 250h20v10h-20z" fill={c.leafEdge} />

      {/* plant */}
      <path d="M170 336q-10-40-26-48M170 336q-2-50 4-70M170 336q12-38 30-44" stroke={c.leafShade} strokeWidth="11" />
      <path d="M150 326h40l-6 36h-28z" fill={c.coral} />
    </Art>
  );
}
