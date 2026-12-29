import type { ComponentProps } from "react";

const LOOKS = {
  page: "text-4xl md:text-6xl",
  message: "text-3xl md:text-4xl",
  lost: "text-2xl md:text-3xl",
  plain: "text-3xl",
  section: "text-3xl md:text-4xl",
  call: "text-4xl md:text-5xl",
  hello: "text-3xl md:text-5xl",
  callout: "text-2xl md:text-3xl",
  window: "text-2xl",
  part: "text-xl",
  drink: "text-lg",
  question: "text-base",
  column: "text-sm uppercase",
};

/** Every title on the site. `look`: its size. With a `tabIndex` the cursor can be put on it. */
export default function Title({ as: Tag, look, ...rest }: { as: "h1" | "h2" | "h3"; look: keyof typeof LOOKS } & Omit<ComponentProps<"h1">, "className">) {
  return <Tag {...rest} className={`leading-[1.08] ${LOOKS[look]}`} />;
}

const SCRIPTS = { magenta: "text-magenta", light: "text-pink-light", lemon: "text-lemon" };

/** The one word of a title in the logo's script. */
export function Script({ color = "magenta", children }: { color?: keyof typeof SCRIPTS; children: string }) {
  return <span className={`font-script font-normal tracking-normal ${SCRIPTS[color]}`}>{children}</span>;
}
