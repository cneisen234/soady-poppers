import type { ReactNode } from "react";
import { Badge } from "./Badge";
import Title from "./Title";

const WASHES = { pink: "dots-pink", lemon: "dots-lemon", teal: "dots-teal" };

/** A page's title, on the fizz. `badge`: the small label over it. `children`: what stands under it. */
export function PageHead({ wash, badge, title, children }: { wash: keyof typeof WASHES; badge: string; title: ReactNode; children: ReactNode }) {
  return (
    <section className={`dots ${WASHES[wash]}`}>
      <div className="relative container mx-auto px-4 py-14 text-center md:py-20">
        <div className="mb-4">
          <Badge dot look={wash === "teal" ? "teal" : "pink"}>
            {badge}
          </Badge>
        </div>
        <Title as="h1" look="page">
          {title}
        </Title>
        {children}
      </div>
    </section>
  );
}

/** A part's title in the middle, with the logo's sparkle under it. `eyebrow`: the small label over it. */
export function SectionHead({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div className="mb-12 flex flex-col items-center text-center">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <Title as="h2" look="section">
        {children}
      </Title>
      <div className="divider mt-5" />
    </div>
  );
}
