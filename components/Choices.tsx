import type { ReactNode } from "react";

/** One of two ways, as big buttons. `label`: what's asked, for screen readers. `unavailable`: why one is gray. */
export function Choices<Value extends string>({ label, chosen, onChoose, options }: { label: string; chosen: Value; onChoose: (value: Value) => void; options: { value: Value; label: string; unavailable?: string }[] }) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {options.map((o) => (
        <button type="button" key={o.value} onClick={() => onChoose(o.value)} aria-pressed={chosen === o.value} disabled={Boolean(o.unavailable)} aria-label={o.unavailable && `${o.label} unavailable: ${o.unavailable}`} title={o.unavailable} className="choice">
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** What a list is narrowed down to, or with an `href` a link to a part of the page. */
export function Pill({ picked, ...rest }: { picked?: boolean; children: string } & ({ href: string } | { onClick: () => void })) {
  const className = "pill whitespace-nowrap";
  return "href" in rest ? <a {...rest} className={className} /> : <button type="button" {...rest} aria-pressed={picked} className={className} />;
}

const PILLS = { card: { pill: "pill pill-small", row: "gap-1.5" }, builder: { pill: "pill pill-big", row: "gap-2" } };

/** One or more of many, as small ones in rows. `look`: on a drink's card, or in the drink builder. */
export function Pills({ look, label, options }: { look: keyof typeof PILLS; label: string; options: { key: string; label: ReactNode; picked: boolean; onPick: () => void; disabled?: boolean }[] }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap ${PILLS[look].row}`}>
      {options.map((o) => (
        <button type="button" key={o.key} onClick={o.onPick} aria-pressed={o.picked} disabled={o.disabled} className={PILLS[look].pill}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
