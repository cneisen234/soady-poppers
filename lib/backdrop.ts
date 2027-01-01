// The color behind each drink on the order page: one that stands out from the drink, from the section's wall and from the
// cards beside it.
// colors on purpose: they're measured against the drinks' own.

import { drinkColors, type Rgb } from "@/lib/draw-cup";
import type { Wall } from "@/lib/menu";
import type { Product } from "@/lib/pricing";

/** `not`: the walls it's too close to. */
const BACKDROPS: { color: string; not: Wall[] }[] = [
  { color: "#9CC3E6", not: ["blue"] },
  { color: "#9CCBA9", not: ["green"] },
  { color: "#F6D271", not: ["yellow", "latte"] },
  { color: "#F4A9C0", not: ["pink"] },
  { color: "#F7B582", not: ["latte", "yellow"] },
  { color: "#C9B3E6", not: ["blue"] },
  { color: "#86CBCB", not: ["green"] },
  { color: "#F08E86", not: ["pink"] },
];
/** How many cards before it have another color: a row is three wide. */
const APART = 2;

/** OKLab: as far apart as two colors look. */
function seen([r, g, b]: Rgb) {
  const [lr, lg, lb] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const apart = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
const toRgb = (color: string): Rgb => [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)];

/** One for each drink, in their order. */
export function backdropsFor(drinks: Product[], wall: Wall): string[] {
  const open = BACKDROPS.filter((b) => !b.not.includes(wall)).map(({ color }) => ({ color, look: seen(toRgb(color)) }));
  return drinks.reduce<string[]>((picked, { mix }) => {
    const drink = drinkColors(mix).map(seen);
    const nearest = (look: number[]) => Math.min(...drink.map((d) => apart(look, d)));
    const [best] = open.filter((b) => !picked.slice(-APART).includes(b.color)).sort((a, b) => nearest(b.look) - nearest(a.look));
    return [...picked, best.color];
  }, []);
}
