// Body parts every character shares, so all faces and hands match and each file stays small.
// Everyone's head and shoulders are at the same height in the drawing; taller people get longer
// legs, and frame() makes their picture taller. At the same width, all are at the same scale.
import { art as c, type Skin } from "../palette";
import type { Pose } from "../svg";

/** viewBox for someone `tall` units taller than Jay. */
export const frame = (tall = 0) => `0 0 200 ${350 + tall}`;

export function Neck({ tone }: { tone: Skin }) {
  return <path d="M89 112h22v26H89z" fill={tone.shade} />;
}

export function Head({ tone }: { tone: Skin }) {
  return (
    <>
      <circle cx="139" cy="86" r="7" fill={tone.shade} />
      <path d="M61 74c0-26 16-40 39-40s39 14 39 40c0 16-2 25-9 34-7 10-18 15-30 15s-23-5-30-15c-7-9-9-18-9-34z" fill={tone.base} />
      <circle cx="62" cy="87" r="9" fill={tone.base} />
      <path d="M59 84q5 0 5 7" stroke={tone.shade} strokeWidth="2.5" />
    </>
  );
}

export function Face({ pose, tone, brow = c.ink, lashes = false }: { pose: Pose; tone: Skin; brow?: string; lashes?: boolean }) {
  const happy = pose === "happy";
  const worried = pose === "worried"; // brows up in the middle, mouth turned down
  return (
    <>
      <path d={happy ? "M83 72q8-6 15-2M113 70q8-4 14 2" : worried ? "M81 77q9-1 15-8M115 69q5 7 13 8" : "M83 76q7-5 14-2M114 74q7-3 12 2"} stroke={brow} strokeWidth={lashes ? 3 : 4} />
      <path d="M107 92q6 6-1 8" stroke={tone.shade} strokeWidth="3" />
      {happy ? (
        <>
          <path d="M83 90q8-11 15 0M113 90q7-11 14 0" stroke={c.ink} strokeWidth="4" />
          <path d="M88 103h33c0 11-7 16-16 16s-17-5-17-16z" fill={c.ink} />
          <path d="M90 103h29l-1 5H91z" fill={c.white} />
          <path d="M97 116q8-6 16 0-8 5-16 0z" fill={c.blush} />
          <path d="M75 101h7M128 101h4" stroke={c.blush} strokeWidth="6" opacity=".6" />
        </>
      ) : (
        <>
          <ellipse cx="92" cy="88" rx="5" ry="7" fill={c.ink} />
          <ellipse cx="121" cy="88" rx="4.5" ry="7" fill={c.ink} />
          <path d="M94 85h0M123 85h0" stroke={c.white} strokeWidth="3.5" />
          <path d={worried ? "M95 112q10-9 20-1" : "M95 108q10 7 20-1"} stroke={c.ink} strokeWidth="3.5" />
        </>
      )}
      {lashes && <path d={happy ? "M83 90l-5-3M127 90l4-3" : "M87 84l-6-4M125 84l5-4"} stroke={c.ink} strokeWidth="2.5" />}
    </>
  );
}

/** Where an arm can be. "open" is a warm welcome, calmer than arms in the air. */
const ARMS = {
  down: { elbow: [37, 177], hand: [35, 214] },
  open: { elbow: [47, 172], hand: [71, 146] },
  up: { elbow: [48, 122], hand: [62, 78] },
} as const;

/** One arm; `far` is the one on the right, in the shade. `out`: how much wider the shoulders are. */
export function Arm({ at, far = false, out = 0, tone, sleeve, edge, long = false }: {
  at: keyof typeof ARMS;
  far?: boolean;
  out?: number;
  tone: Skin;
  sleeve: string;
  edge?: string;
  long?: boolean;
}) {
  const x = (n: number) => (far ? 100 + n + out : 100 - n - out);
  const { elbow: [ex, ey], hand: [hx, hy] } = ARMS[at];
  const colour = far ? tone.shade : tone.base;
  // The sleeve or forearm stops just before the hand.
  const wx = ex + (hx - ex) * 0.86;
  const wy = ey + (hy - ey) * 0.86;
  return (
    <>
      <circle cx={x(hx)} cy={hy} r="9" fill={colour} />
      <path d={`M${x(ex)} ${ey}L${x(wx)} ${wy}`} stroke={long ? sleeve : colour} strokeWidth={long ? 18 : 14} />
      <path d={`M${x(25)} 146L${x(ex)} ${ey}`} stroke={sleeve} strokeWidth="23" />
      {edge && <path d={at === "up" ? `M${x(33)} 154L${x(56)} 130` : `M${x(35)} 142L${x(ex + 10)} ${ey - 5}`} stroke={edge} strokeWidth="2" />}
    </>
  );
}

/** Two legs and shoes. `wide` moves them apart for a broader person. */
export function Legs({ tall = 0, wide = 0, fill, shade, edge, shoe, shoeShade, sole }: {
  tall?: number;
  wide?: number;
  fill: string;
  shade: string;
  edge?: string;
  shoe: string;
  shoeShade: string;
  sole?: string;
}) {
  const b = 316 + tall;
  return (
    <>
      <g transform={wide ? `translate(${wide} 0)` : undefined}>
        <path d={`M${103 - wide} 208h${24 + wide}L124 ${b}h-19z`} fill={shade} />
        <path d={`M104 ${b - 2}h20c4 5 13 6 14 13q0 6-6 6h-24q-5 0-5-5z`} fill={shoeShade} />
      </g>
      <g transform={wide ? `translate(${-wide} 0)` : undefined}>
        <path d={`M73 208h${32 + wide}L98 ${b + 5}H78z`} fill={fill} />
        {edge && <path d={`M75 224L79 ${b}`} stroke={edge} strokeWidth="2" />}
        <path d={`M77 ${b + 3}h22c4 5 14 6 15 14q0 7-6 7H81q-5 0-5-5z`} fill={shoe} />
        {sole && <path d={`M77 ${b + 20}h36`} stroke={sole} strokeWidth="5" />}
      </g>
    </>
  );
}
