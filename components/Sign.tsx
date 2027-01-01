import type { ReactNode } from "react";
import type { SignColor } from "@/lib/menu";

const COLORS: Record<SignColor, string> = { green: "", berry: "sign-berry", orange: "sign-orange", blue: "sign-blue" };
const LOOKS = { page: "sign-page", part: "sign-part", board: "sign-board" };

/** A title, painted on a sign like the one on the shop's hours flyer. `label`: the strip lapped over its top. */
export default function Sign({ as: Tag, look, color, label, children }: { as: "h1" | "h2" | "h3"; look: keyof typeof LOOKS; color: SignColor; label?: string; children: ReactNode }) {
  return (
    <div className={`sign ${LOOKS[look]} ${COLORS[color]}`}>
      {label && <p className="sign-label">{label}</p>}
      <Tag className="sign-paint">{children}</Tag>
    </div>
  );
}

/** The one the home page opens with: both of its lines are the title. */
export function HeroSign({ label, children }: { label: string; children: ReactNode }) {
  return (
    <h1 className="sign sign-hero">
      <span className="sign-label">{label}</span> <span className="sign-paint">{children}</span>
    </h1>
  );
}
