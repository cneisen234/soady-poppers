// The shop's own cup, out of a photo of one, filled with any drink. The picture in public/cup holds only its light and
// shade, so the drink's colors can go under them. All sizes here are on a cup 1000 wide.

import { baseCalled, type Mix, syrupColor } from "@/lib/mix";

export type Rgb = [number, number, number];
type Stop = [at: number, color: Rgb];

export const CUP = { width: 648, height: 1058 };
/** Small enough to draw while it fills, and for a row of them. */
export const CUP_SMALL = { width: 324, height: 529 };

const TOP = 172;
const BOTTOM = 1600;
const FOAM_ENDS = [372, 408] as const;
// colors on purpose: what's in the cup, not the site around it.
const CREAM: Rgb = [255, 243, 226];
const FOAM: Rgb = [255, 250, 241];
const EMPTY: Rgb = [238, 240, 240];
const DARK_SODA = 90;

const hex = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;
const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** The same "chance" every time, so a drink always looks the same. */
function chance(seed: number) {
  const LARGEST = 2147483647;
  let at = seed;
  return () => (at = (at * 16807) % LARGEST) / LARGEST;
}

/** From the top of the drink to the bottom: syrup sinks, so the first one is the lowest. */
function stopsOf({ base, syrups }: Mix): Stop[] {
  const b = hex(baseCalled(base).liquid);
  const s = syrups.map((name) => hex(syrupColor(name)));
  if (!s.length) return [[0, mix(b, [255, 255, 255], 0.08)], [1, b]];
  if (Math.max(...b) < DARK_SODA) return [[0, mix(b, s[s.length - 1], 0.12)], [0.45, b], [1, mix(b, s[0], 0.34)]];
  if (s.length === 1) return [[0, mix(b, s[0], 0.14)], [0.35, mix(b, s[0], 0.36)], [0.7, mix(b, s[0], 0.82)], [1, s[0]]];
  const up = [...s].reverse();
  return [[0, mix(b, up[0], 0.22)], [0.22, mix(b, up[0], 0.45)], ...up.map((color, i): Stop => [0.5 + (0.5 * i) / (up.length - 1), color])];
}

/** What a drink looks like through the cup. */
export const drinkColors = (mix: Mix | null) => (mix ? stopsOf(mix).map(([, color]) => color) : [EMPTY]);

function cloud(width: number, height: number, cell: number, seed: number) {
  const across = Math.ceil(width / cell) + 2;
  const next = chance(seed);
  const grid = Float32Array.from({ length: across * (Math.ceil(height / cell) + 2) }, next);
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / cell);
    const v = smooth(0, 1, y / cell - row);
    for (let x = 0; x < width; x++) {
      const column = Math.floor(x / cell);
      const u = smooth(0, 1, x / cell - column);
      const at = row * across + column;
      out[y * width + x] = (grid[at] * (1 - u) + grid[at + 1] * u) * (1 - v) + (grid[at + across] * (1 - u) + grid[at + across + 1] * u) * v;
    }
  }
  return out;
}

type Art = { cup: HTMLImageElement; print: HTMLImageElement; lid: HTMLImageElement };
type Sized = { cup: Uint8ClampedArray; print: Uint8ClampedArray; clouds: Float32Array };
let art: Promise<Art> | undefined;
const sized = new Map<number, Sized>();

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`${src} didn't load`));
    image.src = src;
  });

/** A try that failed isn't kept: the next cup tries again. */
function loadArt() {
  art ??= Promise.all([load("/cup/cup.webp"), load("/cup/print.webp"), load("/cup/lid.webp")]).then(([cup, print, lid]) => ({ cup, print, lid }));
  art.catch(() => (art = undefined));
  return art;
}

function sizedFor(width: number, height: number, { cup, print }: Art): Sized {
  const made = sized.get(width);
  if (made) return made;
  const pixels = (image: HTMLImageElement) => {
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height).data;
  };
  const [large, middle, small] = [cloud(width, height, width / 3.2, 11), cloud(width, height, width / 9, 29), cloud(width, height, width / 22, 53)];
  const now = { cup: pixels(cup), print: pixels(print), clouds: large.map((v, i) => v * 0.55 + middle[i] * 0.3 + small[i] * 0.15) };
  sized.set(width, now);
  return now;
}

const TOPPINGS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  "Edible Glitter": (ctx) => {
    const next = chance(77);
    for (let i = 0; i < 420; i++) {
      const y = 420 + next() * 1120;
      const narrower = (y - 400) * 0.145;
      const x = 165 + narrower + next() * (690 - narrower * 1.75);
      const size = (1.6 + next() ** 3 * 6.5) * 1.3;
      ctx.fillStyle = ["#fff", "#FFE9A8", "#FFD1E2", "#FFC2DC"][Math.floor(next() * 4)];
      ctx.globalAlpha = 0.45 + next() * 0.55;
      ctx.fillRect(x, y, size, size * (0.5 + next() * 0.5));
    }
  },
  "Cereal Topping": (ctx) => {
    const next = chance(41);
    for (let i = 0; i < 80; i++) {
      const [x, y] = [150 + next() * 700, 186 + next() * 62];
      ctx.fillStyle = ["#E8455F", "#F6A32C", "#F7D33B", "#6DB653", "#8A5CC0"][Math.floor(next() * 5)];
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 9, next() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  "Freeze-Dried Strawberries": (ctx) => {
    const next = chance(91);
    for (let i = 0; i < 46; i++) {
      const [x, y, size] = [150 + next() * 700, 190 + next() * 70, 9 + next() * 15];
      ctx.fillStyle = ["#D9283F", "#F0566A", "#B81830", "#F78C98"][Math.floor(next() * 4)];
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size * 0.3, y - size * 0.7);
      ctx.lineTo(x + size, y + size * 0.5);
      ctx.fill();
    }
  },
  "White Chocolate Drizzle": (ctx) => {
    ctx.strokeStyle = "#FFF4DC";
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.85;
    for (const [x, from, to, wide] of [[190, 250, 560, 15], [255, 240, 470, 11], [690, 240, 520, 13], [775, 250, 640, 16], [610, 235, 400, 10]]) {
      ctx.lineWidth = wide;
      ctx.beginPath();
      ctx.moveTo(x, from);
      ctx.bezierCurveTo(x + 22, from + 90, x - 14, to - 90, x + (x < 500 ? 26 : -26), to);
      ctx.stroke();
    }
  },
};
const CREAMS = ["Cream", "Coconut Cream"];

/** `level`: how full it is, from 0 to 1. Without a drink it's an empty cup. `lid`: it's on. */
export async function drawCup(canvas: HTMLCanvasElement, drink: Mix | null, { level, lid }: { level: number; lid: boolean }) {
  const { width, height } = canvas;
  const loaded = await loadArt();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { cup, print, clouds } = sizedFor(width, height, loaded);
  const scale = width / 1000;
  const image = ctx.createImageData(width, height);
  const out = image.data;
  const stops = drink && stopsOf(drink);
  const creamy = drink?.toppings.some((t) => CREAMS.includes(t));
  const foamy = drink?.toppings.includes("Cold Foam");
  const surface = (BOTTOM - (BOTTOM - TOP) * level) * scale;

  for (let y = 0; y < height; y++) {
    const depth = (y / scale - TOP) / (BOTTOM - TOP);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const at = i * 4;
      const mask = cup[at + 3];
      if (!mask) continue;
      const inkThere = print[at + 3] / 255;
      const wave = clouds[i] - 0.5;
      // The photo's own dark spots stay only in the print: at the cup's sides they're the room behind it.
      const light = Math.max(cup[at] / 128, inkThere > 0.05 ? 0 : 0.86);
      let [r, g, b] = EMPTY;
      let seen = 0.34 + Math.min(0.4, Math.abs(light - 1) * 1.5);
      if (stops && y > surface + wave * 9 * scale) {
        const p = Math.min(1, Math.max(0, depth + wave * 0.3));
        let s = 1;
        while (s < stops.length - 1 && p > stops[s][0]) s++;
        const [fromAt, from] = stops[s - 1];
        const [toAt, to] = stops[s];
        const t = smooth(fromAt, toAt, p);
        const cream = creamy ? smooth(0.5, 0.86, clouds[i] + (0.5 - depth) * 0.85) * 0.86 : 0;
        const foam = foamy ? 1 - smooth(...FOAM_ENDS, y / scale + wave * 90) : 0;
        const through = (k: number) => {
          const plain = from[k] + (to[k] - from[k]) * t;
          const creamed = plain + (CREAM[k] - plain) * cream;
          return creamed + (FOAM[k] - creamed) * foam;
        };
        r = through(0);
        g = through(1);
        b = through(2);
        seen = 1;
      }
      const ink = inkThere * (seen < 1 ? 0.92 : 0.66);
      const shade = 1 + (light - 1) * (ink > 0.05 ? 0.55 : 1.2);
      const lit = (color: number, printed: number) => {
        const c = color + (printed - color) * ink;
        return shade > 1 ? c + (255 - c) * (shade - 1) * 1.15 : c * shade;
      };
      out[at] = lit(r, print[at]);
      out[at + 1] = lit(g, print[at + 1]);
      out[at + 2] = lit(b, print[at + 2]);
      out[at + 3] = Math.max(seen, ink) * mask;
    }
  }
  ctx.putImageData(image, 0, 0);
  if (level === 1) {
    for (const topping of drink?.toppings ?? []) {
      ctx.save();
      ctx.scale(scale, scale);
      TOPPINGS[topping]?.(ctx);
      ctx.restore();
    }
  }
  if (lid) ctx.drawImage(loaded.lid, 0, 0, width, height);
}
