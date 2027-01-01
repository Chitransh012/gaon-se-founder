// The winding path of the map. Stops are counted from the bottom: 0 = start, 1 to 5 = the
// chapters, 6 = finish. They stand in turns on the right and the left.
// Units: x in % of the map's width, y in % of one row, so the same path fits every screen.
export const STOPS = 7;
/** Where a stop's picture has its middle. */
export const stopX = (stop: number) => (stop % 2 ? 25 : 75);
/** The middle of the picture, below the top of its row. */
export const STOP_Y = 32;
const stopY = (stop: number) => (STOPS - 1 - stop) * 100 + STOP_Y;

/** The bend from one stop up to the next: steep in the middle, so it stays clear of the texts. */
const bend = (from: number): [number, number][] => {
  const [x, y, X, Y] = [stopX(from), stopY(from), stopX(from + 1), stopY(from + 1)];
  const reach = (X - x) * 0.82;
  return [[x, y], [x + reach, y], [X - reach, Y], [X, Y]];
};

/** The path between two stops. */
export const pathBetween = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => {
    const [a, b, c, d] = bend(from + i);
    return `${i ? "" : `M${a}`}C${b} ${c} ${d}`;
  }).join("");

/** Points along the last piece of the path, in % of the box between its two stops: for the light that travels on it. */
export function travel(from: number): { x: number; y: number }[] {
  const points = bend(from);
  const [[x0, y0], , , [x3, y3]] = points;
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const mix = (k: 0 | 1) => (1 - t) ** 3 * points[0][k] + 3 * (1 - t) ** 2 * t * points[1][k] + 3 * (1 - t) * t ** 2 * points[2][k] + t ** 3 * points[3][k];
    return { x: ((mix(0) - x0) / Math.abs(x3 - x0)) * 100, y: ((mix(1) - y0) / Math.abs(y3 - y0)) * 100 };
  });
}
