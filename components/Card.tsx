import type { ComponentProps, ReactNode } from "react";

const SHADES = { pink: "", teal: " card-teal", lemon: " card-lemon" };
/** Side by side, their shadows take turns. */
const TURNS = ["pink", "teal", "lemon"] as const;
export const cardShade = (index: number) => TURNS[index % TURNS.length];

/** For something that's pressed as a whole and still looks like a card. */
export const cardLook = ({ shade = "pink", candy = false }: { shade?: keyof typeof SHADES; candy?: boolean }) => `card${SHADES[shade]}${candy ? " card-candy" : ""}`;

/** Something in its own frame. `className`: only how what's in it is arranged, and its room. */
export function Card({ shade, className = "", ...rest }: { shade?: keyof typeof SHADES } & ComponentProps<"div">) {
  return <div {...rest} className={`${cardLook({ shade })} ${className}`} />;
}

/** One line to know. `pink`: something went wrong. */
export function Note({ look = "teal", children, ...rest }: { look?: "teal" | "pink"; children: ReactNode } & Pick<ComponentProps<"div">, "role">) {
  return (
    <div {...rest} className={look === "teal" ? "note note-teal" : "note note-pink"}>
      {children}
    </div>
  );
}
