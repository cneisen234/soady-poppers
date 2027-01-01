import type { ReactNode } from "react";
import type { Wall } from "@/lib/menu";

const WALLS: Record<Wall, string> = { green: "wall", yellow: "wall wall-yellow", pink: "wall wall-pink", blue: "wall wall-blue", latte: "wall wall-latte" };
const GROUNDS = { cream: "on-cream", teal: "on-teal text-bone", ...WALLS };

/** One band across the page. `ground`: what it's on. `first`: the page opens with it; every other one starts with the painted edge. `id`: what the bar over the menu jumps to. */
export function Section({ id, ground, first = false, children }: { id?: string; ground: keyof typeof GROUNDS; first?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`relative scroll-mt-32 ${GROUNDS[ground]}`}>
      {!first && <Edge />}
      <div className={`room container mx-auto ${first ? "room-first" : ""}`}>{children}</div>
    </section>
  );
}

/** The wall's stripes, where one ground meets the next. */
export const Edge = () => <i aria-hidden="true" className="edge" />;

/** Buttons side by side. `middle`: in the middle of the page, and on top of each other on a phone. */
export function Actions({ middle = false, children }: { middle?: boolean; children: ReactNode }) {
  return <div className={`flex gap-3 ${middle ? "flex-col justify-center sm:flex-row" : "flex-wrap"}`}>{children}</div>;
}
