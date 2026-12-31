import { art as c } from "./palette";
import { Art, type ArtProps } from "./svg";

/** A thought bubble with the big repair shop Jay dreams of. The thinker stands at its lower left. */
export function DreamShop(props: ArtProps) {
  return (
    <Art viewBox="0 0 200 150" {...props}>
      <circle cx="10" cy="128" r="5" fill={c.white} />
      <circle cx="27" cy="114" r="8" fill={c.white} />
      <path d="M48 112a28 28 0 0 1-10-53 32 32 0 0 1 48-38 36 36 0 0 1 58-2 30 30 0 0 1 38 34 30 30 0 0 1-12 57q-10 22-34 14-24 16-46 0-28 10-42-12z" fill={c.white} />
      {/* shop: wall, shade side, door, window with phones, striped awning, sign */}
      <path d="M66 52h92v54H66z" fill={c.violet} />
      <path d="M140 52h18v54h-18z" fill={c.violetShade} />
      <path d="M116 72h18v34h-18z" fill={c.dusk} />
      <path d="M74 72h34v22H74z" fill={c.tealEdge} />
      <path d="M83 78v11M91 78v11M99 78v11" stroke={c.indigoShade} strokeWidth="5" />
      <path d="M62 52h100l6 14H56z" fill={c.coral} />
      <path d="M78 52h14l-3 14H73zM106 52h14v14h-15zM134 52h14l4 14h-16z" fill={c.white} />
      <path d="M62 52h100" stroke={c.coralEdge} strokeWidth="2.5" />
      <path d="M84 30h56v20H84z" fill={c.indigo} />
      <path d="M84 30h56" stroke={c.indigoEdge} strokeWidth="2" />
      <path d="M106 34h12v13h-12z" fill={c.ink} />
      <path d="M109 37h6v7h-6z" fill={c.teal} />
    </Art>
  );
}
