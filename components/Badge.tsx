import type { ReactNode } from "react";

const LOOKS = { pink: "badge-pink", teal: "badge-teal", dark: "badge-dark" };

/** `dot`: starts with one, for a label over a title. */
export function Badge({ look = "pink", dot = false, children }: { look?: keyof typeof LOOKS; dot?: boolean; children: ReactNode }) {
  return <span className={`badge ${LOOKS[look]}${dot ? " badge-dot" : ""}`}>{children}</span>;
}
