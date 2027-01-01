import { art as c } from "./palette";
import { Art, type ArtProps } from "./svg";

/** Jay and Arjun's first repair kit: an open roll with screwdrivers, tweezers and a new screen. */
export function RepairKit(props: ArtProps) {
  return (
    <Art viewBox="0 0 160 110" {...props}>
      <path d="M8 18h144v84q0 4-4 4H12q-4 0-4-4z" fill={c.indigoShade} />
      <path d="M126 18h26v84q0 4-4 4h-22z" fill={c.violetShade} />
      <path d="M8 18h144" stroke={c.indigoEdge} strokeWidth="3" />
      {/* two screwdrivers */}
      <path d="M28 48v34M50 48v34" stroke={c.whiteShade} strokeWidth="4" />
      <path d="M28 14v28" stroke={c.coral} strokeWidth="13" />
      <path d="M50 14v28" stroke={c.amber} strokeWidth="13" />
      <path d="M25 12v26M47 12v26" stroke={c.white} strokeWidth="2" opacity=".7" />
      {/* tweezers */}
      <path d="M68 84l5-66 5 66" stroke={c.white} strokeWidth="4" />
      {/* new phone screen */}
      <path d="M94 10h38q4 0 4 4v66H90V14q0-4 4-4z" fill={c.ink} />
      <path d="M95 17h36v56H95z" fill={c.teal} />
      <path d="M95 73l36-56v56z" fill={c.tealShade} />
      <path d="M101 44l16-20" stroke={c.tealEdge} strokeWidth="4" />
      {/* pocket in front */}
      <path d="M8 70h144v32q0 4-4 4H12q-4 0-4-4z" fill={c.indigo} />
      <path d="M126 70h26v32q0 4-4 4h-22z" fill={c.indigoShade} />
      <path d="M8 70h144" stroke={c.indigoEdge} strokeWidth="2.5" />
      <path d="M40 72v32M62 72v32M84 72v32" stroke={c.indigoEdge} strokeWidth="2" strokeDasharray="1 6" />
    </Art>
  );
}
