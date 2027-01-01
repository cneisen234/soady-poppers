"use client";

import { type ReactNode, useEffect, useState } from "react";
import type { Flavor } from "@/lib/big-poppa";
import Boombox from "./Boombox";
import Tape from "./Tape";

/* Where paint can land on the wall, clear of the logo's words: on a phone, then beside the boombox on a computer. */
const LANDS = [
  "top-[-2%] left-[102%] w-36 lg:top-[-4%] lg:left-[45%] lg:w-65",
  "top-[25%] left-[0%] w-45 lg:top-[-8%] lg:left-[64%] lg:w-72",
  "top-[25%] left-[100%] w-45 lg:top-[-5%] lg:left-[97%] lg:w-85",
  "top-[39%] left-[18%] w-45 lg:top-[20%] lg:left-[44%] lg:w-65",
  "top-[39%] left-[52%] w-45 lg:top-[26%] lg:left-[99%] lg:w-90",
  "top-[39%] left-[88%] w-45 lg:top-[41%] lg:left-[43%] lg:w-65",
  "top-[-2%] left-[-2%] w-36 lg:top-[40%] lg:left-[61%] lg:w-80",
  "top-[50%] left-[50%] w-45 lg:top-[39%] lg:left-[82%] lg:w-80",
  "top-[58%] left-[8%] w-45 lg:top-[56%] lg:left-[2%] lg:w-75",
  "top-[62%] left-[95%] w-45 lg:top-[62%] lg:left-[22%] lg:w-75",
  "top-[70%] left-[48%] w-45 lg:top-[66%] lg:left-[61%] lg:w-78",
  "top-[79%] left-[5%] w-45 lg:top-[66%] lg:left-[80%] lg:w-78",
  "top-[82%] left-[90%] w-45 lg:top-[62%] lg:left-[97%] lg:w-82",
];
/** The first ones are in sight as the page opens. */
const IN_SIGHT = 6;
const SHAPES = ["/paint/splat-1.webp", "/paint/splat-2.webp", "/paint/splat-3.webp", "/paint/splat-4.webp"];

/* The page opens with a few, one right after the other, in milliseconds. */
const AT_ONCE = [4, 5];
const SOONEST = 110;
const LATEST = 230;

const between = (least: number, most: number) => least + Math.random() * (most - least);
const oneOf = <Thing,>(things: readonly Thing[]) => things[Math.floor(Math.random() * things.length)];

type Splat = { land: string; shape: string; color: Flavor["color"]; turn: number; size: number };

/** One more, where there's none yet while there's room. */
function thrown(before: Splat[], color: Flavor["color"], lands: string[]): Splat {
  const free = lands.filter((land) => !before.some((s) => s.land === land));
  return { land: oneOf(free.length ? free : lands), shape: oneOf(SHAPES), color, turn: between(0, 360), size: between(0.85, 1.05) };
}

function openingBurst(flavors: Flavor[]) {
  const colors = flavors.map((f) => f.color);
  return Array.from({ length: oneOf(AT_ONCE) }).reduce<Splat[]>((splats) => [...splats, thrown(splats, oneOf(colors.filter((c) => !splats.some((s) => s.color === c))), LANDS.slice(0, IN_SIGHT))], []);
}

/** Paint that isn't there yet when it hits would show up late and out of step. */
const loaded = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => undefined);
};

/**
 * Every flavor is a tape: picked, it plays in the boombox and throws its paint at the wall, where it stays. A few splats
 * hit the wall as the page opens, different ones each time. `first`: the tape that's in already. `children`: the title
 * beside the boombox. The bricks are its parent's, so the wall goes on below it.
 */
export default function Mixtapes({ flavors, first, children }: { flavors: Flavor[]; first: string; children: ReactNode }) {
  const [playing, setPlaying] = useState(first);
  const [played, setPlayed] = useState<string[]>([]);
  const [splats, setSplats] = useState<Splat[]>([]);
  const flavor = flavors.find((f) => f.name === playing) ?? flavors[0];
  const hasPicked = played.length > 0;

  useEffect(() => {
    let isOver = false;
    const timers: number[] = [];
    void Promise.all(SHAPES.map(loaded)).then(() => {
      if (isOver) return;
      let at = 0;
      for (const splat of openingBurst(flavors)) {
        timers.push(window.setTimeout(() => setSplats((before) => [...before, splat]), at));
        at += between(SOONEST, LATEST);
      }
    });
    return () => {
      isOver = true;
      timers.forEach(clearTimeout);
    };
  }, [flavors]);

  function play({ name, color }: Flavor) {
    setPlaying(name);
    if (played.includes(name)) return;
    setPlayed([...played, name]);
    const splat = thrown(splats, color, LANDS);
    setSplats((before) => [...before, splat]);
  }

  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden="true">
        {splats.map(({ land, shape, color, turn, size }, i) => (
          <i key={i} className={`splat ${color} ${land}`} style={{ "--shape": `url(${shape})`, rotate: `${turn}deg`, scale: size } as React.CSSProperties} />
        ))}
      </div>
      <div className="relative container mx-auto px-4 pt-10 pb-6 lg:pt-14 lg:pb-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.62fr_1fr] lg:gap-13">
          {children}
          <Boombox flavor={flavor} turns={hasPicked} />
        </div>
        <p className="sr-only" aria-live="polite">
          {hasPicked && `Now popping: ${flavor.name}`}
        </p>
        <div role="group" aria-label="Flavors" className="shelf shelf-tapes mt-10 grid grid-cols-2 gap-x-4.5 gap-y-2 sm:grid-cols-5 lg:mt-13">
          {flavors.map((f) => (
            <button type="button" key={f.name} onClick={() => play(f)} aria-pressed={f.name === playing} className="tape-pick">
              <Tape flavor={f} />
              <span className="pine" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
