"use client";

import { useEffect, useRef, useState } from "react";
import { SECOND } from "@/lib/dates";
import { CUP, CUP_SMALL, drawCup } from "@/lib/draw-cup";
import type { Mix } from "@/lib/mix";

const LEAST = 0.42 * SECOND;
const A_WHOLE_CUP = 0.9 * SECOND;
/** The stream stops a little before the cup is as full as it gets. */
const STREAM_ENDS = 0.8;
/** How much of the picture's height a full cup's drink takes, in percent. */
const LIQUID_SHARE = 88;

const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The cup in the customizer, filling as things go in. `level`: how full it should be, from 0 to 1; full, its lid goes on.
 * `stream`: the color of what's poured in now.
 */
export default function FillingCup({ mix, level, stream }: { mix: Mix | null; level: number; stream: string | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const now = useRef(0);
  const [pouring, setPouring] = useState<number | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    let isOver = false;
    const failed = (err: unknown) => console.error("[cup] It couldn't be drawn:", err);
    const draw = (size: typeof CUP, at: number, lid: boolean) => {
      if (canvas.width !== size.width) Object.assign(canvas, size);
      return drawCup(canvas, mix, { level: at, lid });
    };
    const finish = () => {
      now.current = level;
      setPouring(null);
      draw(CUP, level, level === 1).catch(failed);
    };
    const from = Math.min(now.current, level);
    const long = wantsStill() || now.current === level ? 0 : LEAST + A_WHOLE_CUP * (level - from);
    const began = performance.now();
    const step = async (time: number) => {
      const t = long ? Math.min(1, (time - began) / long) : 1;
      if (t === 1) return finish();
      now.current = from + (level - from) * Math.max(0, t);
      setPouring(t < STREAM_ENDS ? now.current : null);
      await draw(CUP_SMALL, now.current, false);
      if (!isOver) frame = requestAnimationFrame((next) => void step(next).catch(failed));
    };
    frame = requestAnimationFrame((time) => void step(time).catch(failed));
    return () => {
      isOver = true;
      cancelAnimationFrame(frame);
    };
  }, [mix, level]);

  return (
    <div className="relative">
      {stream && pouring !== null && <span aria-hidden="true" className="stream" style={{ "--syrup": stream, "--reach-up": `${pouring * LIQUID_SHARE}%` } as React.CSSProperties} />}
      <canvas ref={ref} {...CUP} aria-hidden="true" className="relative block h-auto w-full" />
    </div>
  );
}
