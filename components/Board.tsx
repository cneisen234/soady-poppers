import type { ComponentProps, ReactNode } from "react";

/** A sheet of paper on the wall. `className`: only how what's on it is arranged, and its room. */
export function Board({ className, ...rest }: { className: string } & Omit<ComponentProps<"div">, "className">) {
  return <div {...rest} className={`board ${className}`} />;
}

/** One line to know. `pink`: something went wrong. */
export function Note({ look = "teal", children, ...rest }: { look?: "teal" | "pink"; children: ReactNode } & Pick<ComponentProps<"div">, "role">) {
  return (
    <div {...rest} className={look === "teal" ? "note note-teal" : "note note-pink"}>
      {children}
    </div>
  );
}
