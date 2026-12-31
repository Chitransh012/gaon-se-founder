import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** Jay's room in the evening: his savings lie on the bed, in the middle, where nobody stands in front of them. */
export function JayRoom(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      {/* wall with a painted lower half, floor */}
      <path d="M0 0h800v450H0z" fill={c.violetShade} />
      <path d="M0 236h800v104H0z" fill={c.plum} />
      <path d="M0 236h800" stroke={c.violetEdge} strokeWidth="2" opacity=".6" />
      <path d="M14 254h772" stroke={c.white} strokeWidth="3" strokeDasharray="0 14" opacity=".5" />
      <path d="M0 336h800v114H0z" fill={c.ground} />
      <path d="M0 336h800" stroke={c.path} strokeWidth="6" />

      {/* window: evening sky, moon, a hill */}
      <path d="M104 72h124v136H104z" fill={c.night} />
      <path d="M104 180q60-34 124-8v36H104z" fill={c.tealDeep} />
      <circle cx="194" cy="108" r="15" fill={c.amberEdge} />
      <path d="M130 94l4 6-4 6-4-6zM150 134l3 5-3 5-3-5zM210 146l3 5-3 5-3-5z" fill={c.amberEdge} />
      <path d="M104 72h124v136H104zM166 72v136M104 140h124" stroke={c.amberShade} strokeWidth="8" />
      <path d="M94 212h144" stroke={c.amber} strokeWidth="8" />

      {/* hanging bulb */}
      <path d="M400 0v42" stroke={c.dusk} strokeWidth="4" />
      <path d="M382 60q0-20 18-20t18 20z" fill={c.coral} />
      <circle cx="400" cy="66" r="10" fill={c.amberEdge} />

      {/* shelf with school books and a little cup */}
      <path d="M516 112h20v52h-20zM580 118h18v46h-18z" fill={c.tealShade} />
      <path d="M538 104h18v60h-18z" fill={c.coralShade} />
      <path d="M558 110h20v54h-20z" fill={c.indigo} />
      <path d="M521 122h10M543 114h8M563 122h10" stroke={c.white} strokeWidth="3" opacity=".7" />
      <path d="M640 134h28q0 20-14 20t-14-20zM654 154v10M646 164h16" stroke={c.amber} strokeWidth="4" fill={c.amberShade} />
      <path d="M500 168h190" stroke={c.amberShade} strokeWidth="9" />
      <path d="M500 164h190" stroke={c.amberEdge} strokeWidth="2" />

      {/* bed: headboard, mattress, folded blanket, pillow */}
      <path d="M700 226h22v148h-22z" fill={c.amberShade} />
      <path d="M344 330h366v26H344z" fill={c.amberShade} />
      <path d="M352 354v30M704 354v30" stroke={c.amberShade} strokeWidth="13" />
      <path d="M340 300q0-12 12-12h350v44H340z" fill={c.indigoShade} />
      <path d="M340 300q0-12 12-12h350v14H340z" fill={c.indigo} />
      <path d="M346 288h352" stroke={c.indigoEdge} strokeWidth="3" />
      <path d="M344 332h358" stroke={c.amberEdge} strokeWidth="2" />
      <path d="M540 288h72v44h-72z" fill={c.coralShade} />
      <path d="M540 288h72M558 290v42M594 290v42" stroke={c.coralEdge} strokeWidth="3" />
      <path d="M632 288q-6-26 14-28h40q18 2 14 28z" fill={c.whiteShade} />
      <path d="M634 270q4-9 14-10h38" stroke={c.white} strokeWidth="3" />

      {/* the savings: a few notes, coins, the open money box */}
      <path d="M386 290l10-15h48l-8 15z" fill={c.leafShade} />
      <path d="M398 284l12-15h46l-10 15z" fill={c.leaf} />
      <path d="M422 277h10" stroke={c.leafEdge} strokeWidth="5" />
      <path d="M462 285h12M464 279h12M462 273h12M484 285h10" stroke={c.amber} strokeWidth="7" />
      <path d="M461 271h12M483 283h10M464 277h10" stroke={c.amberEdge} strokeWidth="2" />
      <path d="M502 262h28v26h-28z" fill={c.teal} />
      <path d="M520 262h10v26h-10z" fill={c.tealShade} />
      <path d="M500 262l4-10h28l-2 10z" fill={c.tealDeep} />
      <path d="M502 262h28" stroke={c.tealEdge} strokeWidth="3" />

      {/* small rug */}
      <ellipse cx="400" cy="416" rx="180" ry="20" fill={c.tealDeep} />
      <ellipse cx="400" cy="416" rx="160" ry="15" stroke={c.teal} strokeWidth="2" opacity=".6" />
    </Art>
  );
}
