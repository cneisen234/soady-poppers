"use client";

import { useEffect, useRef } from "react";
import { CUP, CUP_SMALL, drawCup } from "@/lib/draw-cup";
import type { Mix } from "@/lib/mix";

const DRAW_AHEAD = "300px";

/** A drink in the shop's cup, drawn when it's nearly on screen. The drink's name stands beside it, so it says nothing itself. */
export default function Cup({ mix, large = false }: { mix: Mix | null; large?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const watcher = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        watcher.disconnect();
        drawCup(canvas, mix, { level: 1, lid: true }).catch((err) => console.error("[cup] It couldn't be drawn:", err));
      },
      { rootMargin: DRAW_AHEAD },
    );
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, [mix]);
  return <canvas ref={ref} {...(large ? CUP : CUP_SMALL)} aria-hidden="true" className="block h-auto w-full" />;
}
