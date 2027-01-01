import Link from "next/link";
import type { ComponentProps } from "react";

const LOOKS = { pop: "btn-pop", line: "btn-line", cream: "btn-cream", paper: "btn-paper", locked: "btn-locked", neon: "bp-btn", neonLine: "bp-btn-line" };

type Pressed = Omit<ComponentProps<"button">, "className">;
type Goes = Omit<ComponentProps<typeof Link>, "className" | "href"> & { href: string };

/** Another website opens beside this one. */
const beside = (href: string) => href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" };

/** Every button on the site. With an `href` it goes to a page. `cream`: for the dark bands. `paper`: for the walls. `wide`: as wide as what it stands in. */
export function Button({ look = "pop", kind = "normal", wide = false, ...rest }: { look?: keyof typeof LOOKS; kind?: "normal" | "small"; wide?: boolean } & (Pressed | Goes)) {
  const className = `${LOOKS[look]}${kind === "small" ? " btn-small" : ""}${wide ? " w-full" : ""}`;
  return "href" in rest ? <Link {...rest} {...beside(rest.href)} className={className} /> : <button type="button" {...rest} className={className} />;
}

const ROUND_LOOKS = {
  close: "px-2 text-2xl",
  step: "px-2.5 py-0.5 text-sm",
  clear: "size-6 bg-border text-sm",
  menu: "size-10 bg-pink/14 transition-colors aria-expanded:bg-magenta aria-expanded:text-bone",
};

/** A round one with only a sign in it. `label`: what it does, for screen readers. */
export function RoundButton({ label, look, ...rest }: { label: string; look: keyof typeof ROUND_LOOKS } & Omit<Pressed, "aria-label">) {
  return <button type="button" {...rest} aria-label={label} className={`round-btn tap ${ROUND_LOOKS[look]}`} />;
}

const TEXT_LOOKS = { underlined: "tap underline", quiet: "tap text-xs text-stone underline", plain: "tap hover:underline", lemon: "tap text-lemon-soft hover:underline" };

/** One that reads as words in a line. */
export function TextButton({ look, ...rest }: { look: keyof typeof TEXT_LOOKS } & Pressed) {
  return <button type="button" {...rest} className={TEXT_LOOKS[look]} />;
}

/** A link in or under a text. */
export function TextLink({ look, ...rest }: { look: keyof typeof TEXT_LOOKS } & Goes) {
  return <Link {...rest} {...beside(rest.href)} className={TEXT_LOOKS[look]} />;
}
