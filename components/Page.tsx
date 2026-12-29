import type { ReactNode } from "react";

const GROUNDS = { cream: "", paper: "bg-paper", teal: "on-teal text-bone relative overflow-hidden", glow: "on-teal glow-pink glow-band text-bone relative overflow-hidden", spot: "dots dots-spot" };
const ROOMS = { wide: "section-room", menu: "section-room pb-10", photos: "section-room pb-6", last: "section-room pt-6", even: "px-4 py-12" };

/** One band across the page. `id`: its place on the page, for a link to it. `ground`: what it's on. `room`: the space around what's in it. */
export function Section({ id, ground = "cream", room = "wide", children }: { id?: string; ground?: keyof typeof GROUNDS; room?: keyof typeof ROOMS; children: ReactNode }) {
  return (
    <section id={id} className={`${GROUNDS[ground]} ${id ? "scroll-mt-32" : ""}`}>
      <div className={`relative z-10 container mx-auto ${ROOMS[room]}`}>{children}</div>
    </section>
  );
}

/** Buttons side by side. `middle`: in the middle of the page, and on top of each other on a phone. */
export function Actions({ middle = false, children }: { middle?: boolean; children: ReactNode }) {
  return <div className={`flex gap-3 ${middle ? "flex-col justify-center sm:flex-row" : "flex-wrap"}`}>{children}</div>;
}
