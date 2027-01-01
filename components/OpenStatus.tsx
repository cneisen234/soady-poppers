"use client";

import type { ReactNode } from "react";
import { openState, type WeekHours } from "@/lib/dates";
import { useNow } from "./use-now";

/** The front window's neon, small, for the header. `children`: under when it opens or closes. Without them it's only the sign. */
export default function OpenStatus({ hours, children }: { hours: WeekHours | null; children?: ReactNode }) {
  const now = useNow();
  // The hours couldn't be read.
  if (!hours) return children;
  const state = now && openState(now, hours);
  const sign = <span className={`little-sign ${state?.open ? "little-sign-lit" : ""}`}>{state && (state.open ? "Open" : "Closed")}</span>;
  if (!children) return sign;
  return (
    <div className="flex items-center gap-2.5">
      {sign}
      <div className="hidden min-h-9 flex-col justify-center gap-0.5 text-sm whitespace-nowrap xl:flex leading-tight font-semibold text-ash">
        {state && state.until && <span>{state.until}</span>}
        {children}
      </div>
    </div>
  );
}
