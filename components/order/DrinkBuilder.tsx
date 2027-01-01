"use client";

import { type ReactNode, useState } from "react";
import { addOnCents, baseIn, type Build, type BuilderOptions, freeSyrups, isOffered, styleName } from "@/lib/drinks";
import { baseCalled, baseShelves, syrupColor, syrupShelves } from "@/lib/mix";
import { formatCents } from "@/lib/money";
import type { Product } from "@/lib/pricing";
import { Note } from "../Board";
import { Button } from "../Button";
import { Pills } from "../Choices";
import Icon from "../Icon";
import Sticker from "../Sticker";
import Switch from "../Switch";
import Title from "../Title";
import { Sheet } from "../Window";
import Bottle from "./Bottle";
import Can from "./Can";
import { useCart } from "./CartProvider";
import FillingCup from "./FillingCup";

const STEP_NAMES = { size: "Size", base: "Base", flavors: "Flavors", addons: "Add-ons" };

/** How full the cup is with only its base, what each flavor adds, and where it waits for the last step. */
const LEVELS = { base: 0.66, flavor: 0.07, almost: 0.94 };
const NAMED_ON_STICKER = 2;

const toggled = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);
const isSame = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

const Picked = () => (
  <span className="picked-mark">
    <Icon name="check" size={12} />
  </span>
);

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-2.5">
        <Title as="h3" look="part">
          {title}
        </Title>
      </div>
      {children}
    </div>
  );
}

/** What a drink can be made on, each as what it's poured from. */
function Cans({ label, bases, pickedId, onPick }: { label: string; bases: BuilderOptions["bases"]; pickedId?: string; onPick: (base: BuilderOptions["bases"][number]) => void }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {bases.map((b) => (
        <button type="button" key={b.id} onClick={() => onPick(b)} aria-pressed={b.id === pickedId} className="pick-can">
          <Picked />
          <Can base={b.name} />
          <span className="flex min-h-[2.3em] items-center text-center font-display text-sm leading-tight font-semibold">{b.name}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * A drink built step by step, in the cup beside it. `from`: the menu drink it starts as, with its flavors in it already;
 * without one it starts from nothing. Its base is the menu drink's own, or asked for first when that comes in more than
 * one. `menu`: the drinks it may turn out to be.
 */
export default function DrinkBuilder({ options, drink, from, menu, onClose }: { options: BuilderOptions; drink: Product; from?: Product; menu: Product[]; onClose: () => void }) {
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
  /** The color of what was poured in last. */
  const [stream, setStream] = useState<string | null>(null);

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

  const named = (from: { id: string; name: string }[], ids: string[]) => ids.flatMap((id) => from.find((o) => o.id === id)?.name ?? []);
  const syrups = named(options.syrups, syrupIds);
  const mix = base ? { base: base.name, syrups, toppings: [...named(options.toppings, toppingIds), ...(extras.milkId ? ["Cream"] : [])] } : null;
  const level = !base ? 0 : from || isLast ? 1 : Math.min(LEVELS.almost, LEVELS.base + syrups.length * LEVELS.flavor);
  const isOnBase = (ids: string[]) => options.bases.some((b) => ids.includes(b.id) && (b.id === base?.id || b.sugarFreeId === base?.id));
  const isMenuDrink = (p: Product) => Boolean(p.custom) && isOnBase(p.custom!.baseIds) && isSame(p.custom!.recipe.syrupIds, syrupIds);
  const called = from && isMenuDrink(from) ? from.name : menu.find(isMenuDrink)?.name;
  const more = syrups.length - NAMED_ON_STICKER;
  const holds = [...syrups.slice(0, NAMED_ON_STICKER), ...(more > 0 ? [`${more} more`] : [])].join(" + ");
  const cheapest = Math.min(...sizes.map((s) => s.priceCents));
  const isSmall = sizes.length > 1 && size?.priceCents === cheapest;

  function pickBase(picked: BuilderOptions["bases"][number]) {
    setBaseId(picked.id);
    setStream(baseCalled(picked.name).liquid);
  }

  function finish() {
    if (!size || !base || sugarFree === null) return;
    add({ variationId: size.id, sugarFree: null, build: { sugarFree, baseId: base.id, syrupIds, toppingIds, ...extras }, name });
    onClose();
  }

  const cup = (
    <div className="wall wall-once relative overflow-hidden [--counter-high:2.25rem] lg:[--counter-high:4.6rem]">
      <div className="counter" />
      <div className={`stands absolute bottom-2 left-1/2 z-1 w-32 origin-bottom -translate-x-[85%] transition-transform duration-300 lg:bottom-5 lg:w-72 lg:-translate-x-[58%] ${isSmall ? "scale-80" : ""}`}>
        <FillingCup key={baseId} mix={mix} level={level} stream={stream} />
      </div>
      {base && (
        <div className="absolute bottom-8 left-1/2 z-2 w-29 translate-x-[6%] lg:right-4 lg:bottom-14 lg:left-auto lg:w-38 lg:translate-x-0">
          <Sticker over={holds || base.name} under={called ?? "Made for you"} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {called && !from && `That’s a ${called}`}
      </p>
    </div>
  );

  const under = asksBase ? (
    <p className="text-ash">This drink comes in two bases</p>
  ) : (
    <ol className="flex gap-1.5">
      {steps.map((s, i) => (
        <li key={s} className="flex-1">
          <button type="button" className="step" aria-current={i === step ? "step" : undefined} disabled={i > step && !(i === step + 1 && isDone)} onClick={() => setStep(i)}>
            {STEP_NAMES[s]}
          </button>
        </li>
      ))}
    </ol>
  );

  const foot = !asksBase && (
    <>
      {step > 0 && (
        <Button look="line" onClick={() => setStep(step - 1)}>
          Back
        </Button>
      )}
      <span className="price ml-auto" aria-live="polite">
        {formatCents(totalCents)}
      </span>
      <Button disabled={!isDone} onClick={isLast ? finish : () => setStep(step + 1)}>
        {isLast ? "Add to cart" : "Next"}
      </Button>
    </>
  );

  return (
    <Sheet title={from ? name : "Build Your Own"} step={asksBase ? "Base" : STEP_NAMES[current]} under={under} beside={cup} foot={foot} onClose={onClose}>
      {asksBase && (
        <Question title="Pick one">
          <Cans label="Base" bases={options.bases.filter((b) => ownBases.includes(b.id))} onPick={pickBase} />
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

      {current === "base" &&
        baseShelves(offered(options.bases)).map(({ shelf, options: bases }) => (
          <Question key={shelf} title={shelf}>
            <Cans label={`${shelf} bases`} bases={bases} pickedId={base?.id} onPick={pickBase} />
          </Question>
        ))}

      {current === "flavors" && !asksBase && (
        <>
          {leftOut.length > 0 && (
            <div className="mb-4">
              <Note>
                {sugarFree ? "Not offered sugar-free" : "Only offered sugar-free"}, so it’s left out: {leftOut.map((o) => o.name).join(", ")}
              </Note>
            </div>
          )}
          <p className="mb-4 text-ash">{`${free} free, then ${formatCents(options.syrupCents)} each, ${options.maxSyrups} at most.`}</p>
          <p className="sr-only" aria-live="polite">
            {syrupIds.length} selected{paidCents > 0 ? `, ${formatCents(paidCents)} more` : ""}
          </p>
          {syrupShelves(offered(options.syrups)).map(({ shelf, options: shelfSyrups }) => (
            <Question key={shelf} title={shelf}>
              <div role="group" aria-label={`${shelf} flavors`} className="-mx-2 grid grid-cols-6 gap-y-10 pt-6 md:grid-cols-10">
                {shelfSyrups.map((s) => {
                  const picked = syrupIds.includes(s.id);
                  return (
                    <div key={s.id} className="rack-slot">
                      <button
                        type="button"
                        className="bottle"
                        aria-pressed={picked}
                        disabled={!picked && syrupIds.length >= options.maxSyrups}
                        onClick={() => {
                          setPickedSyrups(toggled(syrupIds, s.id));
                          setStream(picked ? null : syrupColor(s.name));
                        }}
                      >
                        <Picked />
                        <Bottle syrup={s.name} />
                        <span className="bottle-name">{s.name}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </Question>
          ))}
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
