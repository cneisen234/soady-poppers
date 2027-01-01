import type { ComponentProps } from "react";

const LOOKS = {
  message: "text-3xl md:text-4xl",
  section: "text-3xl md:text-[2.75rem]",
  window: "text-2xl md:text-3xl",
  part: "text-xl",
  drink: "text-xl",
  column: "text-lg",
};

/** A title that isn't painted on a sign (Sign.tsx). `look`: its size. With a `tabIndex` the cursor can be put on it. */
export default function Title({ as: Tag, look, ...rest }: { as: "h1" | "h2" | "h3"; look: keyof typeof LOOKS } & Omit<ComponentProps<"h1">, "className">) {
  return <Tag {...rest} className={`leading-[1.08] ${LOOKS[look]}`} />;
}
