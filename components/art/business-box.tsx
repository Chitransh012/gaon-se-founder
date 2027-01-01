import { art as c } from "./palette";
import { Art, type ArtProps } from "./svg";

/** Jay's business box: an open tin with a coin crystal on it. `full`: 0 (empty) to 4 layers of savings. */
export function BusinessBox({ full, ...props }: ArtProps & { full: number }) {
  return (
    <Art viewBox="0 0 160 120" {...props}>
      {/* open lid, dark inside */}
      <path d="M26 46l12-34h96l-10 34z" fill={c.tealDeep} />
      <path d="M38 12h96" stroke={c.tealEdge} strokeWidth="3" />
      <path d="M20 46h112v20H20z" fill={c.ink} />
      {/* savings: each week one more layer, higher than the one before */}
      {full > 0 && <path d="M28 58h96" stroke={c.amberShade} strokeWidth="12" strokeDasharray="0 16" />}
      {full > 1 && <path d="M36 50h84" stroke={c.amber} strokeWidth="14" strokeDasharray="0 16" />}
      {full > 2 && <path d="M46 40l8-14h34l-6 16zM84 42l6-15h30l-8 16z" fill={c.leaf} />}
      {full > 2 && <path d="M54 26h34M90 27h30" stroke={c.leafEdge} strokeWidth="2" />}
      {full > 3 && <path d="M44 42h72M60 31h40" stroke={c.amber} strokeWidth="14" strokeDasharray="0 16" />}
      {full > 3 && <path d="M41 37h6M57 26h6M73 26h6M89 26h6" stroke={c.amberEdge} strokeWidth="2" />}
      {/* front and shaded side */}
      <path d="M14 58h122v52q0 4-4 4H18q-4 0-4-4z" fill={c.teal} />
      <path d="M114 58h22v52q0 4-4 4h-18z" fill={c.tealShade} />
      <path d="M14 58h122" stroke={c.tealEdge} strokeWidth="3" />
      <path d="M64 68l14 18-14 20-14-20z" fill={c.coral} />
      <path d="M50 86h28M64 68v38" stroke={c.coralEdge} strokeWidth="2" />
    </Art>
  );
}
