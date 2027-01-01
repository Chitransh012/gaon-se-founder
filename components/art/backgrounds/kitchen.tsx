import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/** Dinner time in Jay's home: the plates are ready on a mat in the middle, people stand left and right of it. */
export function Kitchen(props: ArtProps) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      {/* wall, painted lower half with a white rangoli line, floor */}
      <path d="M0 0h800v450H0z" fill={c.plum} />
      <path d="M0 226h800v106H0z" fill={c.coralShade} opacity=".55" />
      <path d="M0 226h800" stroke={c.coralEdge} strokeWidth="2" opacity=".7" />
      <path d="M14 244h772" stroke={c.white} strokeWidth="4" strokeDasharray="0 16" opacity=".6" />
      <path d="M0 328h800v122H0z" fill={c.ground} />
      <path d="M0 328h800" stroke={c.path} strokeWidth="6" />

      {/* window: night sky, moon, a neem tree */}
      <path d="M96 70h116v128H96z" fill={c.night} />
      <path d="M96 172q58-28 116-6v32H96z" fill={c.tealDeep} />
      <circle cx="128" cy="104" r="14" fill={c.amberEdge} />
      <path d="M176 92l4 6-4 6-4-6zM152 130l3 5-3 5-3-5z" fill={c.amberEdge} />
      <path d="M96 70h116v128H96zM154 70v128" stroke={c.amberShade} strokeWidth="8" />
      <path d="M86 202h136" stroke={c.amber} strokeWidth="8" />

      {/* hanging lantern */}
      <path d="M400 0v40" stroke={c.dusk} strokeWidth="4" />
      <path d="M384 48h32l6 36h-44z" fill={c.amber} />
      <path d="M402 48h14l6 36h-20z" fill={c.amberShade} />
      <path d="M382 46h36M376 86h48" stroke={c.tealShade} strokeWidth="7" />
      <path d="M394 58l-4 18" stroke={c.amberEdge} strokeWidth="4" />

      {/* shelves with steel and brass pots */}
      <path d="M520 104h32v26h-32zM618 100h26v30h-26z" fill={c.whiteShade} />
      <path d="M540 104h12v26h-12zM634 100h10v30h-10z" fill={c.whiteDeep} />
      <path d="M566 130q-10-26 6-32h20q16 6 6 32z" fill={c.amber} />
      <path d="M586 98h6q16 6 6 32h-14q10-16 2-32z" fill={c.amberShade} />
      <path d="M518 104h36M568 96h28M616 100h30" stroke={c.white} strokeWidth="3" />
      <path d="M506 134h160" stroke={c.amberShade} strokeWidth="9" />
      <path d="M506 130h160" stroke={c.amberEdge} strokeWidth="2" />
      <path d="M530 156v12M566 156v14M602 156v12M638 156v14" stroke={c.whiteDeep} strokeWidth="4" />
      <path d="M530 180h0M602 180h0" stroke={c.whiteShade} strokeWidth="25" />
      <path d="M566 182h0M638 182h0" stroke={c.amber} strokeWidth="25" />
      <path d="M514 154h142" stroke={c.dusk} strokeWidth="4" />

      {/* clay stove with a fire and a pot */}
      <path d="M560 340v-44q0-14 14-14h112q14 0 14 14v44z" fill={c.sandShade} />
      <path d="M668 282h18q14 0 14 14v44h-32z" fill={c.violetShade} opacity=".5" />
      <path d="M574 282h112" stroke={c.coralEdge} strokeWidth="3" />
      <path d="M598 340v-22q22-22 44 0v22z" fill={c.ink} />
      <path d="M606 340q-2-16 14-26 16 10 14 26z" fill={c.coral} />
      <path d="M613 340q0-9 7-14 8 5 7 14z" fill={c.amber} />
      <path d="M586 280q-12-36 8-42h54q20 6 8 42z" fill={c.tealShade} />
      <path d="M634 238h14q20 6 8 42h-22q12-20 0-42z" fill={c.tealDeep} />
      <path d="M588 238h66" stroke={c.tealEdge} strokeWidth="5" />
      <path d="M612 224q-8-9 0-17t0-17M634 222q-7-8 0-15" stroke={c.white} strokeWidth="3" opacity=".6" />

      {/* mat with two plates of dal, roti and sabzi, and a glass */}
      <path d="M266 372h268l44 52H222z" fill={c.tealDeep} />
      <path d="M284 380h232l30 36H254z" stroke={c.teal} strokeWidth="2.5" />
      <ellipse cx="342" cy="398" rx="46" ry="14" fill={c.whiteDeep} />
      <ellipse cx="342" cy="395" rx="44" ry="12" fill={c.whiteShade} />
      <ellipse cx="458" cy="398" rx="46" ry="14" fill={c.whiteDeep} />
      <ellipse cx="458" cy="395" rx="44" ry="12" fill={c.whiteShade} />
      <path d="M324 393h22M440 393h22" stroke={c.sand} strokeWidth="13" />
      <path d="M324 390h20M440 390h20" stroke={c.coralEdge} strokeWidth="3" />
      <path d="M366 391h0M482 391h0" stroke={c.amber} strokeWidth="14" />
      <path d="M358 401h0M474 401h0" stroke={c.leaf} strokeWidth="9" />
      <path d="M392 372h18l-3 26h-12z" fill={c.tealEdge} />
    </Art>
  );
}
