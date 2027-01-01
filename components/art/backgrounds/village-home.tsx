import { art as c } from "../palette";
import { Art, type ArtProps } from "../svg";

/**
 * Jay's home at dusk. The empty yard on the left and in the middle is where characters stand.
 * On the horizon: a temple, the village water tank and trees.
 */
export const VillageHome = (props: ArtProps) => <House {...props} wall={{ lit: c.violet, shade: c.violetShade, edge: c.violetEdge }} door={{ lit: c.amber, shade: c.amberShade, edge: c.amberEdge }} />;

/** Dadi's home: the same kind of house in the same village, with teal walls and an indigo door. */
export const DadiHome = (props: ArtProps) => <House {...props} wall={{ lit: c.tealShade, shade: c.tealDeep, edge: c.tealEdge }} door={{ lit: c.indigo, shade: c.indigoShade, edge: c.indigoEdge }} />;

type Paint = { lit: string; shade: string; edge: string };

function House({ wall, door, ...props }: ArtProps & { wall: Paint; door: Paint }) {
  return (
    <Art viewBox="0 0 800 450" cover {...props}>
      {/* sky: flat bands, no gradients */}
      <path d="M0 0h800v450H0z" fill={c.night} />
      <path d="M0 110q400-60 800 0v340H0z" fill={c.dusk} />
      <path d="M0 185q400-55 800 0v265H0z" fill={c.plum} />
      <path d="M0 245q400-45 800 0v205H0z" fill={c.rose} />
      <circle cx="250" cy="262" r="42" fill={c.glow} />
      {/* stars are little crystals */}
      <path d="M96 60l5 8-5 8-5-8zM330 38l4 7-4 7-4-7zM612 52l5 8-5 8-5-8zM214 104l3 5-3 5-3-5zM716 118l3 5-3 5-3-5zM452 88l3 5-3 5-3-5z" fill={c.amberEdge} />

      {/* far away: a temple with its flag, a water tank and trees, then hills */}
      <path d="M322 296v-34q2-32 20-52 18 20 20 52v34zM366 296v-24q16-18 32 0v24z" fill={c.violetShade} />
      <path d="M322 262q2-32 20-52 18 20 20 52M328 246h28M325 262h34M342 210v-20" stroke={c.violetEdge} strokeWidth="1.5" opacity=".7" />
      <path d="M342 188l18 5-18 6z" fill={c.coral} />
      <path d="M206 214q17-9 34 0v22h-34z" fill={c.violetShade} />
      <path d="M210 236l-4 50M236 236l4 50M223 236v50M208 260h30" stroke={c.violetShade} strokeWidth="4" />
      <path d="M206 234v-20q17-9 34 0" stroke={c.violetEdge} strokeWidth="1.5" opacity=".7" />
      <path d="M304 280h0M402 276h0M420 266h0M438 278h0M176 268h0" stroke={c.tealDeep} strokeWidth="34" />
      <path d="M0 292q120-50 250-12t270 2 280-10v90H0z" fill={c.hill} />

      {/* ground and the path to the door */}
      <path d="M0 322q400-26 800 0v128H0z" fill={c.ground} />
      <path d="M498 354h74q-20 60-130 96H200q220-20 298-96z" fill={c.path} />
      <path d="M56 346q51-14 106 0-53 14-106 0zM400 352q34-10 68 0-34 10-68 0z" fill={c.night} />

      {/* neem tree */}
      <path d="M96 346q8-60-2-116h22q-6 60 6 116z" fill={c.violetShade} />
      <path d="M20 190q-6-44 38-52 12-42 56-34 44-2 48 38 38 14 24 52-10 34-54 28-30 20-58 2-46 6-54-34z" fill={c.tealShade} />
      <path d="M104 222q-28 18-58-8 44 4 54-26 40 20 80-10-8 40-46 38-14 10-30 6z" fill={c.tealDeep} />
      <path d="M24 176q4-32 38-34 10-36 48-32" stroke={c.teal} strokeWidth="2.5" />

      {/* house: lit front, shaded side, tiled roof */}
      <path d="M598 236l146-6v112l-146 8z" fill={wall.shade} />
      <path d="M466 236l66-62 66 62v114H466z" fill={wall.lit} />
      <path d="M526 154l152-4 86 88-152 6z" fill={c.coralShade} />
      <path d="M526 154l86 90-18 2-64-68-68 66-18-2z" fill={c.coral} />
      <path d="M444 242l82-88 152-4 86 88M563 182l145-4M588 210l148-5" stroke={c.coralEdge} strokeWidth="2.5" />
      <path d="M466 250v100M598 250v98" stroke={wall.edge} strokeWidth="2" />
      {/* door, window, lamp light */}
      <path d="M508 350v-82q24-18 48 0v82z" fill={door.lit} />
      <path d="M532 350v-91q14 0 24 9v82z" fill={door.shade} />
      <path d="M508 350v-82q24-18 48 0v82" stroke={door.edge} strokeWidth="3" />
      <path d="M646 262l52-3v42l-52 3z" fill={c.amber} />
      <path d="M672 261v42M646 283l52-3" stroke={wall.shade} strokeWidth="4" />
      {/* marigold string over the door, white wall painting */}
      <path d="M496 252q36 16 72 0" stroke={c.amber} strokeWidth="7" strokeDasharray="0 9" />
      <path d="M472 336l7-10 7 10 7-10 7 10M564 336l7-10 7 10 7-10 7 10M532 200l9 11-9 11-9-11z" stroke={c.white} strokeWidth="2.5" />
      <path d="M606 334l130-7" stroke={c.white} strokeWidth="3" strokeDasharray="0 10" />
      {/* step */}
      <path d="M494 350h78l8 12h-94z" fill={wall.edge} />

      {/* charpai */}
      <path d="M632 392v30M754 386v30M660 376v24M736 372v20" stroke={c.amberShade} strokeWidth="7" />
      <path d="M632 390l34-18 88-4-2 18z" fill={c.white} />
      <path d="M650 391l32-20M676 390l30-20M702 388l28-19M728 387l20-18" stroke={c.coral} strokeWidth="3" />
      <path d="M632 390l120-4" stroke={c.amber} strokeWidth="7" />

      {/* water pots */}
      <path d="M420 352q-20-26 4-38h20q24 12 4 38z" fill={c.coral} />
      <path d="M438 314h6q24 12 4 38h-14q14-20 4-38z" fill={c.coralShade} />
      <path d="M420 313h28" stroke={c.coralEdge} strokeWidth="5" />
      <path d="M424 300h20l-4 11h-12z" fill={c.teal} />
    </Art>
  );
}
