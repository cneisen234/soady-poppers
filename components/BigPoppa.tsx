// Big Poppa's Kettle Corn has its own look: paint, stickers and photos taped to a wall. Every piece of it is here, for its
// own page and for its band on the home page and the menu.

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { bigPoppa, type Neon } from "@/lib/big-poppa";
import { Button } from "./Button";

const NEONS: Record<Neon | "bone", string> = { cyan: "neon-cyan", lime: "neon-lime", pink: "neon-pink", purple: "neon-purple", yellow: "neon-yellow", gold: "neon-gold", bone: "neon-bone" };
const BEHIND = { cyan: "behind-cyan", lime: "behind-lime", pink: "behind-pink", purple: "behind-purple", dark: "behind-dark" };

/* One tile of dripping paint, in pixels: it repeats, so the drips stay the same size on any screen. */
const TILE = 300;
const TILE_HIGH = 88;
const EDGE = 11;
const DRIPS = [[16, 20, 24], [50, 11, 58], [84, 26, 18], [120, 14, 40], [150, 9, 68], [178, 24, 28], [214, 12, 48], [246, 20, 20], [276, 13, 54]] as const;
const DRIP_SPOTS = [[40, 11, 7], [110, 12, 6], [200, 11, 8], [265, 12, 6], [34, 40, 3], [68, 80, 4.5], [100, 52, 2.5], [134, 70, 3.5], [165, 84, 3], [196, 58, 2.5], [230, 78, 4], [262, 46, 2.5], [290, 66, 3], [12, 62, 2], [118, 86, 2], [208, 34, 2], [300, 30, 2.5], [0, 44, 2.5]] as const;
const SPLAT_SPOTS = [[158, 60, 13], [60, 150, 10], [172, 138, 8], [40, 78, 8], [120, 34, 7], [186, 96, 5], [74, 36, 5], [150, 176, 5], [26, 116, 4], [192, 52, 3], [96, 188, 3]] as const;

const Spots = ({ at }: { at: readonly (readonly [x: number, y: number, r: number])[] }) => at.map(([cx, cy, r]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />);

/** Paint running down from the top edge. */
function Drips({ neon }: { neon: Neon }) {
  const id = `drips-${neon}`;
  return (
    <svg width="100%" height={TILE_HIGH} aria-hidden="true" className={`bp-drips absolute top-0 left-0 ${NEONS[neon]}`}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={TILE} height={TILE_HIGH}>
          <g fill="var(--neon)">
            <rect width={TILE} height={EDGE} />
            {DRIPS.map(([x, wide, long]) => (
              <g key={x}>
                <rect x={x} width={wide} height={EDGE + long} rx={wide / 2} />
                <circle cx={x + wide / 2} cy={EDGE + long} r={Math.max((wide / 2) * 1.15, 5)} />
              </g>
            ))}
            <Spots at={DRIP_SPOTS} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height={TILE_HIGH} fill={`url(#${id})`} />
    </svg>
  );
}

const DRAWINGS = {
  splat: {
    box: "0 0 210 210",
    lines: (
      <g fill="var(--neon)">
        <path d="M104 44c22-6 52 4 55 40 3 30-14 66-48 66-30 0-62-12-64-50-2-34 35-50 57-56zM150 96c6 14 4 30-2 40-4-10-6-26 2-40zM70 132c-8 10-10 24-8 34 8-8 12-22 8-34z" />
        <Spots at={SPLAT_SPOTS} />
      </g>
    ),
  },
  arrow: { box: "0 0 170 130", lines: <path d="M12 42C52 8 116 6 138 66l-30-2M138 66l-2-30" fill="none" stroke="var(--neon)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /> },
  star: { box: "0 0 100 100", lines: <path d="M50 4c6 32 14 40 46 46-32 6-40 14-46 46-6-32-14-40-46-46 32-6 40-14 46-46z" fill="var(--neon)" /> },
  cassette: {
    box: "0 0 120 80",
    lines: (
      <g fill="none" stroke="var(--neon)" strokeWidth="3" strokeLinecap="round">
        <rect x="3" y="3" width="114" height="74" rx="10" strokeWidth="4" />
        <rect x="20" y="18" width="80" height="26" rx="5" />
        <circle cx="40" cy="31" r="7" />
        <circle cx="80" cy="31" r="7" />
        <path d="M33 31h4M83 31h4" />
        <path d="M30 60h60" strokeWidth="4" opacity="0.7" />
      </g>
    ),
  },
  crown: {
    box: "0 0 120 84",
    lines: (
      <g fill="var(--neon)">
        <path d="M8 74l-6-54 34 26L60 8l24 38 34-26-6 54z" stroke="var(--bp-black)" strokeOpacity="0.5" strokeWidth="3" strokeLinejoin="round" />
        <Spots at={[[2, 20, 6], [118, 20, 6], [60, 8, 6]]} />
      </g>
    ),
  },
};

/** One of the drawings, sprayed on. `at`: where, how big and how tilted. */
export function Spray({ what, neon, at }: { what: keyof typeof DRAWINGS; neon: Neon; at: string }) {
  const { box, lines } = DRAWINGS[what];
  return (
    <svg viewBox={box} aria-hidden="true" className={`${NEONS[neon]} ${at}`}>
      {lines}
    </svg>
  );
}

/** Light of one color on the wall. `at`: where, and how big. `strong`: how much of it. */
export const Glow = ({ neon, at, strong = 0.5, soft = false }: { neon: Neon; at: string; strong?: number; soft?: boolean }) => <div className={`bp-glow ${soft ? "bp-glow-soft" : ""} ${NEONS[neon]} ${at}`} style={{ opacity: strong }} />;

const GROUNDS = { brick: "bp-brick", concrete: "bp-concrete", gold: "bp-gold-room" };

type WallProps = {
  id?: string;
  ground: keyof typeof GROUNDS;
  /** The color of the paint that runs down from its top edge. */
  drips?: Neon;
  /** The fine dots of overspray, from faint to strong. */
  overspray?: "opacity-50" | "opacity-60" | "opacity-70" | "opacity-90";
  /** Darker, so words on brick are easy to read. */
  dim?: boolean;
  /** Paint thrown at it. `at`: where, how big and how tilted. */
  splats: [neon: Neon, at: string][];
  /** More of what's behind the words. */
  behind?: ReactNode;
  children: ReactNode;
};

/** One band of wall across the page. */
export function Wall({ id, ground, drips, overspray, dim = false, splats, behind, children }: WallProps) {
  return (
    <section id={id} className={`relative overflow-hidden ${GROUNDS[ground]} ${id ? "scroll-mt-20" : ""}`}>
      {dim && <div className="bp-dim" />}
      {overspray && <div className={`bp-spray ${overspray}`} />}
      {behind}
      {drips && <Drips neon={drips} />}
      {splats.map(([neon, at]) => (
        <Spray key={at} what="splat" neon={neon} at={`absolute ${at}`} />
      ))}
      <div className={`relative container mx-auto px-4 ${drips ? "pt-28 pb-20 md:pt-32 md:pb-24" : "py-20 md:py-28"}`}>{children}</div>
    </section>
  );
}

/** A small label on a swipe of paint. */
const Swipe = ({ neon, children }: { neon: Neon; children: string }) => <span className={`bp-swipe ${NEONS[neon]}`}>{children}</span>;

const THROWS = {
  name: "bp-throw-huge bp-throw-name leading-[0.92] text-6xl md:text-8xl",
  under: "bp-throw-under leading-[0.95] text-5xl md:text-7xl",
  elite: "leading-[0.95] text-6xl md:text-8xl",
  big: "leading-[0.95] text-5xl md:text-7xl",
  band: "leading-[0.95] text-5xl md:text-6xl",
  long: "leading-[0.95] text-4xl md:text-6xl",
};
type ThrowProps = { look: keyof typeof THROWS; neon?: Neon | "bone"; behind: keyof typeof BEHIND; children: string };

/** Words in bubble letters. `behind`: the color of their block shadow. */
export const Throw = ({ look, neon = "bone", behind, children }: ThrowProps) => <span className={`bp-throw block ${THROWS[look]} ${NEONS[neon]} ${BEHIND[behind]}`}>{children}</span>;

/** A part's title, with its label over it. `beside`: a drawing next to the label. */
export function WallTitle({ label, neon, beside, ...title }: { label: string; neon: Neon; beside?: ReactNode } & ThrowProps) {
  return (
    <>
      <p className="mb-4 inline-flex items-center gap-3">
        {beside}
        <Swipe neon={neon}>{label}</Swipe>
      </p>
      <h2>
        <Throw {...title} />
      </h2>
    </>
  );
}

const tilt = (name: "--sticker-tilt" | "--flyer-tilt", degrees: number) => ({ [name]: `${degrees}deg` }) as CSSProperties;

/* As if they were slapped on by hand. */
const STICKER_TILTS = [-5, 4, -3, 6, -6, 3, -4, 5, -2];

export function Stickers({ flavors }: { flavors: { name: string; color: Neon }[] }) {
  return flavors.map(({ name, color }, i) => (
    <span key={name} className={`bp-sticker ${NEONS[color]}`} style={tilt("--sticker-tilt", STICKER_TILTS[i % STICKER_TILTS.length])}>
      {name}
    </span>
  ));
}

/** A photo taped to the wall. `shape`: cropped to it; without one it keeps its own. `className`: its place. */
export function Flyer({ src, alt, width, height, sizes, tilted, shape, className = "" }: { src: string; alt: string; width: number; height: number; sizes: string; tilted: number; shape?: string; className?: string }) {
  return (
    <div className={`bp-tape relative rotate-(--flyer-tilt) ${className}`} style={tilt("--flyer-tilt", tilted)}>
      <div className={`bp-flyer${shape ? " bp-flyer-small" : ""}`}>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className={`w-full object-cover ${shape ?? ""}`} />
      </div>
    </div>
  );
}

/** Its band on the shop's other pages. `photoFirst`: the photo on the left. */
export function KettleCornBand({ id, label, drips, splats, photo, tilted, photoFirst = false, button }: { id?: string; label: string; drips: Neon; splats: WallProps["splats"]; photo: { src: string; alt: string; width: number; height: number }; tilted: number; photoFirst?: boolean; button: string }) {
  return (
    <div className="bp-scope">
      <Wall id={id} ground="brick" dim overspray="opacity-50" drips={drips} splats={splats}>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <WallTitle label={label} neon="cyan" look={photoFirst ? "band" : "long"} behind="pink">
              Big Poppa’s Kettle Corn
            </WallTitle>
            <p className="bp-words mt-5 max-w-md text-lg">{bigPoppa.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Stickers flavors={bigPoppa.mainFlavors} />
            </div>
            <div className="mt-8">
              <Button look="neon" href="/big-poppas">
                {button}
              </Button>
            </div>
          </div>
          <Flyer {...photo} sizes="(min-width: 480px) 448px, 100vw" tilted={tilted} className={`mx-auto w-full max-w-md ${photoFirst ? "-order-1" : ""}`} />
        </div>
      </Wall>
    </div>
  );
}
