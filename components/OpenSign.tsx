"use client";

import { openState, type WeekHours } from "@/lib/dates";
import { useNow } from "./use-now";

const Tubes = ({ className }: { className: string }) => (
  <svg viewBox="0 0 320 212" aria-hidden="true" textAnchor="middle" className={`neon block h-auto w-full overflow-visible ${className}`}>
    <path className="tube-line" d="M66 24H30Q12 24 12 42V172Q12 190 30 190H58M262 190H290Q308 190 308 172V42Q308 24 290 24H254" />
    <text className="tube-orange" x="160" y="38" fontSize="38" letterSpacing="2">
      WE ARE
    </text>
    <text className="tube-blue" x="161" y="126" fontSize="94" letterSpacing="3">
      OPEN
    </text>
    <text className="tube-pink" x="160" y="188" fontSize="47">
      Come in!
    </text>
  </svg>
);

const ROOMS = { small: { glass: "px-4 pt-5 pb-3", words: "mt-2.5 text-[0.95rem]" }, large: { glass: "px-7 pt-9 pb-7 md:px-10 md:pt-12 md:pb-9", words: "mt-6 text-xl" } };

/** The neon in the shop's front window, lit while it's open. Dark until the page knows the time. */
export default function OpenSign({ hours, size }: { hours: WeekHours; size: keyof typeof ROOMS }) {
  const now = useNow();
  const state = now && openState(now, hours);
  const room = ROOMS[size];
  return (
    <div className="frame">
      <div className={`night ${room.glass}`}>
        <div className="relative">
          {state?.open && <Tubes className="neon-glow absolute inset-0" />}
          <Tubes className={state?.open ? "relative" : "neon-off"} />
        </div>
        <p className={`min-h-[1.3em] text-center text-balance font-display leading-tight font-semibold text-bone ${room.words}`} aria-live="polite">
          {state && (state.open ? state.until : ["Closed", state.until].filter(Boolean).join(". "))}
        </p>
      </div>
    </div>
  );
}
