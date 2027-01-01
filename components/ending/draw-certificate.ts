// Draws the certificate on a canvas, in the phone itself: nothing is sent or stored anywhere.
// Colours come from the design tokens in app/globals.css, fonts from the page.

export const CERTIFICATE = { width: 1600, height: 1200 };
const LOGO = "/brand/logo-clean.png";

/** Every text on it, already in the reader's language. */
export interface CertificateTexts {
  title: string;
  subtitle: string;
  to: string;
  name: string;
  reason: string;
  /** Label and value, left to right. The last one is gold. */
  facts: [label: string, value: string][];
}

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("the logo didn't load"));
    image.src = src;
  });
}

export async function drawCertificate(canvas: HTMLCanvasElement, texts: CertificateTexts) {
  const family = getComputedStyle(document.body).fontFamily;
  const all = Object.values(texts).flat(2).join(" ");
  // A canvas doesn't wait for fonts. If one can't load, the phone's own font is used.
  const [logo] = await Promise.all([loadImage(LOGO), ...["400", "600", "700"].map((w) => document.fonts.load(`${w} 40px ${family}`, all).catch(() => []))]);

  const { width, height } = CERTIFICATE;
  canvas.width = width; // also clears it
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("no canvas");
  const [bg, surface, border, text, muted, teal, indigo, violet, coral, magenta, amber] = ["bg", "surface", "border", "text", "text-muted", "teal", "indigo", "violet", "coral", "magenta", "amber"].map(token);
  const middle = width / 2;

  // ---------- background and frame ----------
  c.fillStyle = bg;
  c.fillRect(0, 0, width, height);
  for (const [x, y, colour] of [[0, 0, teal], [width, 0, violet], [0, height, indigo], [width, height, coral]] as const) {
    const glow = c.createRadialGradient(x, y, 0, x, y, 640);
    glow.addColorStop(0, colour);
    glow.addColorStop(1, "transparent");
    c.globalAlpha = 0.22;
    c.fillStyle = glow;
    c.fillRect(0, 0, width, height);
  }
  c.globalAlpha = 1;
  const brand = (from: number, to: number) => {
    const g = c.createLinearGradient(from, 0, to, 0);
    [teal, indigo, violet, coral].forEach((colour, i) => g.addColorStop(i / 3, colour));
    return g;
  };
  const frame = (inset: number, radius: number, line: number, style: string | CanvasGradient) => {
    c.beginPath();
    c.roundRect(inset, inset, width - 2 * inset, height - 2 * inset, radius);
    c.lineWidth = line;
    c.strokeStyle = style;
    c.stroke();
  };
  frame(36, 40, 10, brand(36, width - 36));
  frame(62, 24, 2, border);

  // ---------- crystals from the logo ----------
  const crystal = (x: number, y: number, r: number, [a, b, d, e]: string[]) => {
    const facet = (colour: string, points: [number, number][]) => {
      c.beginPath();
      points.forEach(([px, py], i) => c[i ? "lineTo" : "moveTo"](x + px * r, y + py * r));
      c.closePath();
      c.fillStyle = colour;
      c.fill();
      c.strokeStyle = bg;
      c.lineWidth = 3;
      c.stroke();
    };
    facet(a, [[0, -1.5], [-0.8, -0.2], [0, 0.1]]);
    facet(b, [[0, -1.5], [0.8, -0.2], [0, 0.1]]);
    facet(d, [[-0.8, -0.2], [0, 1.5], [0, 0.1]]);
    facet(e, [[0.8, -0.2], [0, 1.5], [0, 0.1]]);
  };
  crystal(250, 250, 74, [coral, teal, indigo, violet]);
  crystal(width - 250, 250, 74, [teal, coral, violet, magenta]);
  crystal(400, 190, 30, [violet, indigo, teal, teal]);
  crystal(width - 400, 190, 30, [coral, magenta, violet, indigo]);

  const logoHeight = 290;
  c.drawImage(logo, middle - (logoHeight * logo.width) / logo.height / 2, 82, (logoHeight * logo.width) / logo.height, logoHeight);

  // ---------- text ----------
  c.textAlign = "center";
  const font = (weight: number, size: number) => { c.font = `${weight} ${size}px ${family}`; };
  /** Makes the letters smaller until the line fits. */
  const fit = (words: string, weight: number, size: number, room: number, smallest = 24) => {
    for (font(weight, size); c.measureText(words).width > room && size > smallest; size -= 2) font(weight, size - 2);
    return size;
  };
  const write = (words: string, x: number, y: number, style: string | CanvasGradient) => {
    c.fillStyle = style;
    c.fillText(words, x, y);
  };

  fit(texts.title, 700, 112, 1200);
  const half = c.measureText(texts.title).width / 2;
  write(texts.title, middle, 478, brand(middle - half, middle + half));
  font(600, 56);
  write(texts.subtitle, middle, 556, text);
  font(400, 44);
  write(texts.to, middle, 652, muted);
  fit(texts.name, 700, 128, 1240, 40);
  write(texts.name, middle, 790, text);
  c.fillStyle = brand(middle - 330, middle + 330);
  c.fillRect(middle - 330, 832, 660, 6);
  fit(texts.reason, 400, 44, 1340);
  write(texts.reason, middle, 904, muted);

  // ---------- class, date and points ----------
  const boxes = { left: 110, top: 950, gap: 24, height: 156 };
  const boxWidth = (width - 2 * boxes.left - 2 * boxes.gap) / 3;
  texts.facts.forEach(([label, value], i) => {
    const x = boxes.left + i * (boxWidth + boxes.gap);
    c.beginPath();
    c.roundRect(x, boxes.top, boxWidth, boxes.height, 20);
    c.fillStyle = surface;
    c.fill();
    c.strokeStyle = border;
    c.lineWidth = 2;
    c.stroke();
    const at = x + boxWidth / 2;
    font(600, 34);
    write(label, at, boxes.top + 52, muted);
    const colour = i === texts.facts.length - 1 ? amber : text;
    const room = boxWidth - 40;
    fit(value, 700, 50, room, 34);
    if (c.measureText(value).width <= room) return write(value, at, boxes.top + 118, colour);
    // A long class name: two lines, as even as possible, in the same size.
    const words = value.split(" ");
    const splits = words.map((_, n) => [words.slice(0, n).join(" "), words.slice(n).join(" ")]);
    const widest = (rows: string[]) => Math.max(...rows.map((row) => c.measureText(row).width));
    const rows = splits.reduce((a, b) => (widest(b) < widest(a) ? b : a));
    fit(rows.reduce((a, b) => (c.measureText(b).width > c.measureText(a).width ? b : a)), 700, 34, room, 14);
    rows.forEach((row, n) => write(row, at, boxes.top + 96 + n * 40, colour));
  });
}
