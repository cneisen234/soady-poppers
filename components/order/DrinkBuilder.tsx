"use client";

import { type ReactNode, useState } from "react";
import { addOnCents, baseIn, type Build, type BuilderOptions, freeSyrups, isOffered, styleName } from "@/lib/drinks";
import { formatCents } from "@/lib/money";
import type { Product } from "@/lib/pricing";
import { Button } from "../Button";
import { Note } from "../Card";
import { Pills } from "../Choices";
import Switch from "../Switch";
import Title from "../Title";
import { Sheet } from "../Window";
import { useCart } from "./CartProvider";

const STEP_NAMES = { size: "Size", base: "Base", flavors: "Flavors", addons: "Add-ons" };

const toggled = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <Title as="h3" look="question">
          {title}
        </Title>
        {hint && <p className="text-right text-xs text-stone">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

/**
 * A drink built step by step. `from`: the menu drink it starts as, with its flavors in it already; without one it starts
 * from nothing. Its base is the menu drink's own, or asked for first when that comes in more than one.
 */
export default function DrinkBuilder({ options, drink, from, onClose }: { options: BuilderOptions; drink: Product; from?: Product; onClose: () => void }) {
  const { add } = useCart();
  const { name, variations, style } = from ?? drink;
  const sizes = variations.filter((v) => v.available);
  const recipe = from?.custom?.recipe;
  const ownBases = from?.custom?.baseIds ?? [];
  const steps: (keyof typeof STEP_NAMES)[] = from ? ["size", "flavors", "addons"] : ["size", "base", "flavors", "addons"];

  const [step, setStep] = useState(0);
  const [sizeId, setSizeId] = useState(sizes[0]?.id);
  const [pickedStyle, setPickedStyle] = useState<boolean | null>(from ? false : null);
  const [baseId, setBaseId] = useState(ownBases.length === 1 ? ownBases[0] : "");
  const [pickedSyrups, setPickedSyrups] = useState(recipe?.syrupIds ?? []);
  const [pickedToppings, setPickedToppings] = useState(recipe?.toppingIds ?? []);
  const [extras, setExtras] = useState<Pick<Build, "caffeine" | "electrolytes" | "milkId">>({ caffeine: false, electrolytes: false, milkId: null });

  const styles = [false, true].filter((sugarFree) => (from ? baseIn(options, baseId, sugarFree) && (!style || style === "either" || (style === "sugar-free") === sugarFree) : options.bases.some((b) => isOffered(b, sugarFree))));
  const sugarFree = styles.length === 1 ? styles[0] : pickedStyle;
  const offered = <T extends BuilderOptions["syrups"][number]>(all: T[]) => all.filter((o) => isOffered(o, sugarFree === true));
  // What's picked stays picked, but only what can be had this way goes in, also after a change to sugar-free and back.
  const going = (from: BuilderOptions["syrups"], ids: string[]) => ids.filter((id) => offered(from).some((o) => o.id === id));
  const syrupIds = going(options.syrups, pickedSyrups);
  const toppingIds = going(options.toppings, pickedToppings);
  const base = baseIn(options, baseId, sugarFree === true);
  const size = sizes.find((s) => s.id === sizeId);
  const leftOut = from ? [...options.syrups, ...options.toppings].filter((o) => [...pickedSyrups, ...pickedToppings].includes(o.id) && ![...syrupIds, ...toppingIds].includes(o.id)) : [];

  const free = freeSyrups(options, recipe);
  const paidCents = Math.max(0, syrupIds.length - free) * options.syrupCents;
  const totalCents = (size?.priceCents ?? 0) + addOnCents(options, { syrupIds, ...extras }, free);

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isDone = { size: Boolean(size) && sugarFree !== null, base: Boolean(base), flavors: syrupIds.length > 0, addons: true }[current];
  const asksBase = Boolean(from) && !baseId;

  function finish() {
    if (!size || !base || sugarFree === null) return;
    add({ variationId: size.id, sugarFree: null, build: { sugarFree, baseId: base.id, syrupIds, toppingIds, ...extras }, name });
    onClose();
  }

  const foot = !asksBase && (
    <>
      {step > 0 && (
        <Button look="line" kind="small" onClick={() => setStep(step - 1)}>
          Back
        </Button>
      )}
      <span className="ml-auto font-display text-lg text-magenta-deep">{formatCents(totalCents)}</span>
      <Button kind="small" disabled={!isDone} onClick={isLast ? finish : () => setStep(step + 1)}>
        {isLast ? "Add to cart" : "Next"}
      </Button>
    </>
  );

  return (
    <Sheet title={from ? name : "Build Your Own"} under={asksBase ? "Pick a base" : `Step ${step + 1} of ${steps.length} · ${STEP_NAMES[current]}`} foot={foot} onClose={onClose}>
      {asksBase && (
        <Question title="This drink comes in two bases — pick one">
          <Pills look="builder" label="Base" options={options.bases.filter((b) => ownBases.includes(b.id)).map((b) => ({ key: b.id, label: b.name, picked: false, onPick: () => setBaseId(b.id) }))} />
        </Question>
      )}

      {!asksBase && current === "size" && (
        <>
          <Question title="Pick a size">
            <Pills look="builder" label="Size" options={sizes.map((s) => ({ key: s.id, label: `${s.name} · ${formatCents(s.priceCents)}`, picked: s.id === sizeId, onPick: () => setSizeId(s.id) }))} />
          </Question>
          {styles.length > 1 && (
            <Question title="Regular or sugar-free?">
              <Pills look="builder" label="Regular or sugar-free" options={styles.map((s) => ({ key: styleName(s), label: styleName(s), picked: s === sugarFree, onPick: () => setPickedStyle(s) }))} />
            </Question>
          )}
        </>
      )}

      {current === "base" && (
        <Question title="Pick your base">
          <Pills look="builder" label="Base" options={offered(options.bases).map((b) => ({ key: b.id, label: b.name, picked: b.id === base?.id, onPick: () => setBaseId(b.id) }))} />
        </Question>
      )}

      {current === "flavors" && (
        <>
          {leftOut.length > 0 && (
            <div className="mb-4">
              <Note>
                {sugarFree ? "Not offered sugar-free" : "Only offered sugar-free"}, so it’s left out: {leftOut.map((o) => o.name).join(", ")}
              </Note>
            </div>
          )}
        <Question title="Pick your flavors" hint={`${free} free, then ${formatCents(options.syrupCents)} each · max ${options.maxSyrups}`}>
          <p className="mb-2 text-sm text-ash" aria-live="polite">
            {syrupIds.length} selected{paidCents > 0 ? ` · +${formatCents(paidCents)}` : ""}
          </p>
          <Pills
            look="builder"
            label="Flavors"
            options={offered(options.syrups).map((s) => {
              const picked = syrupIds.includes(s.id);
              return { key: s.id, label: s.name, picked, disabled: !picked && syrupIds.length >= options.maxSyrups, onPick: () => setPickedSyrups(toggled(syrupIds, s.id)) };
            })}
          />
        </Question>
        </>
      )}

      {current === "addons" && (
        <>
          {offered(options.toppings).length > 0 && (
            <Question title="Creams & toppings (free)">
              <Pills look="builder" label="Creams and toppings" options={offered(options.toppings).map((t) => ({ key: t.id, label: t.name, picked: toppingIds.includes(t.id), onPick: () => setPickedToppings(toggled(toppingIds, t.id)) }))} />
            </Question>
          )}
          <Question title="Add-ons">
            <div className="space-y-2">
              <Switch label={`Caffeine (+${formatCents(options.caffeineCents)})`} on={extras.caffeine} onChange={(caffeine) => setExtras({ ...extras, caffeine })} />
              <Switch label={`Electrolytes (+${formatCents(options.electrolyteCents)})`} on={extras.electrolytes} onChange={(electrolytes) => setExtras({ ...extras, electrolytes })} />
            </div>
          </Question>
          {options.milks.length > 0 && (
            <Question title={`Milk alternative (+${formatCents(options.milkCents)})`}>
              <Pills look="builder" label="Milk alternative" options={[{ id: null, name: "None" }, ...options.milks].map((m) => ({ key: m.name, label: m.name, picked: extras.milkId === m.id, onPick: () => setExtras({ ...extras, milkId: m.id }) }))} />
            </Question>
          )}
        </>
      )}
    </Sheet>
  );
}
