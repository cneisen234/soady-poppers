"use client";

import { openState, type WeekHours } from "@/lib/dates";
import { useNow } from "./use-now";

const LOOKS = {
  unknown: { pill: "border-(--stone-edge) bg-(--stone-wash) text-ash", dot: "bg-stone" },
  open: { pill: "border-(--leaf-edge) bg-(--leaf-wash) text-(--pine-dark)", dot: "twinkle bg-(--leaf)" },
  closed: { pill: "border-(--pink-edge) bg-(--pink-wash) text-(--rose-dark)", dot: "bg-(--pink-deep)" },
};

/** "Open till 5pm". `short`: only "Open" or "Closed", for the header on a phone. Nothing while the hours couldn't be read. */
export default function OpenStatus({ hours, short = false }: { hours: WeekHours | null; short?: boolean }) {
  const now = useNow();
  if (!hours) return null;
  const state = now && openState(now, hours);
  const word = state?.open ? "Open" : "Closed";
  const look = LOOKS[!state ? "unknown" : state.open ? "open" : "closed"];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-1 font-display leading-none font-semibold whitespace-nowrap ${short ? "text-[0.72rem]" : "text-[0.76rem]"} ${look.pill}`}>
      <span aria-hidden="true" className={`size-2 rounded-full ${look.dot}`} />
      {state ? (!short && state.until) || word : "Hours"}
    </span>
  );
}
