import Image from "next/image";

// The diamond, then the arrow, traced on the 520 x 541 logo.
const SHINE: [number, number][] = [
  [255.5, 25], [284.5, 68], [255.5, 112], [226.5, 68], [255.5, 25],
  [334, 54], [340, 65], [338, 103], [325, 96.5], [301, 130], [297.5, 120], [285.5, 113], [304, 85], [300, 82], [295.5, 73], [334, 54], [255.5, 25],
];
const shape = `polygon(${SHINE.map(([x, y]) => `${((x / 520) * 100).toFixed(2)}% ${((y / 541) * 100).toFixed(2)}%`).join(",")})`;

/**
 * The big logo on the home page: it floats slowly, a glow breathes behind it, and light passes over
 * the diamond and the arrow. Plain CSS (`hero-*` in globals.css), and only `transform` and `opacity` change,
 * so the phone's graphics chip does the work. It never starts if the phone asks for less motion.
 */
export function HeroLogo() {
  return (
    // Decorative: the same logo is already named in the header.
    <div aria-hidden="true" className="relative isolate">
      <div
        className="hero-glow absolute -inset-x-[4%] -inset-y-[6%] -z-10 scale-95 opacity-60"
        // A plain gradient that fades out: a blur filter would be slow on cheap phones.
        style={{ background: "radial-gradient(closest-side, rgb(129 140 248 / .38), rgb(192 132 252 / .16) 55%, transparent)" }}
      />
      <div className="hero-float">
        <Image src="/brand/logo-clean.png" alt="" width={520} height={541} sizes="(min-width: 1024px) 384px, 320px" className="h-auto w-full" priority fetchPriority="high" />
        <div data-shine className="absolute inset-0 overflow-hidden motion-reduce:hidden" style={{ clipPath: shape }}>
          <div
            className="hero-shine absolute top-0 left-[28%] h-[28%] w-[12%] opacity-0"
            style={{ background: "linear-gradient(100deg, transparent 15%, rgb(255 255 255 / .6) 50%, transparent 85%)" }}
          />
        </div>
      </div>
    </div>
  );
}
