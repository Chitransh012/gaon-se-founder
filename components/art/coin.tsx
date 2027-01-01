import { art as c } from "./palette";
import { Art, type ArtProps } from "./svg";

/** One rupee coin, for the coin counters. */
export function Coin(props: ArtProps) {
  return (
    <Art viewBox="0 0 20 20" {...props}>
      <circle cx="10" cy="10" r="9.5" fill={c.amberShade} />
      <circle cx="9.4" cy="9.4" r="8" fill={c.amber} />
      <path d="M4 7a6.4 6.4 0 0 1 5-4" stroke={c.amberEdge} strokeWidth="1.5" />
      <path d="M6.5 5.6h6M6.5 8.4h6M6.5 5.6c5 0 5 5.2 0 5.2l4.4 3.8" stroke={c.ink} strokeWidth="1.4" />
    </Art>
  );
}
