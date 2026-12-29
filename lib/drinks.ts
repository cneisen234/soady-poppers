// The drink builder's rules, the same for the page and for the checkout: what can go in a drink, what that adds to its
// price, and how it's written on the order.

type Option = { id: string; name: string };
type StyledOption = Option & { availableRegular: boolean; availableSugarFree: boolean };
/** `sugarFreeId`: what it becomes in a sugar-free drink (Coke → Coke Zero). */
type Base = StyledOption & { sugarFreeId: string | null };

/** What a menu drink comes with: its flavors are included, more of them cost extra. */
export type Recipe = { syrupIds: string[]; toppingIds: string[] };

export type BuilderOptions = {
  bases: Base[];
  syrups: StyledOption[];
  toppings: StyledOption[];
  milks: Option[];
  freeSyrups: number;
  maxSyrups: number;
  syrupCents: number;
  caffeineCents: number;
  electrolyteCents: number;
  milkCents: number;
};

/** What somebody built. */
export type Build = {
  sugarFree: boolean;
  baseId: string;
  syrupIds: string[];
  toppingIds: string[];
  caffeine: boolean;
  electrolytes: boolean;
  milkId: string | null;
};

export const styleName = (sugarFree: boolean) => (sugarFree ? "Sugar-free" : "Regular");

export const isOffered = (option: StyledOption, sugarFree: boolean) => (sugarFree ? option.availableSugarFree : option.availableRegular);

const pick = <T extends Option>(options: T[], id: string) => options.find((o) => o.id === id);

/** The base that goes in, once it's known if the drink is sugar-free. */
export function baseIn(options: BuilderOptions, baseId: string, sugarFree: boolean): Base | undefined {
  const base = pick(options.bases, baseId);
  const used = sugarFree && base?.sugarFreeId ? pick(options.bases, base.sugarFreeId) : base;
  return used && isOffered(used, sugarFree) ? used : undefined;
}

export const freeSyrups = (options: BuilderOptions, recipe: Recipe | undefined) => recipe?.syrupIds.length ?? options.freeSyrups;

/** Also for a build that isn't finished. */
export const addOnCents = (options: BuilderOptions, build: Pick<Build, "syrupIds" | "caffeine" | "electrolytes" | "milkId">, free: number) =>
  Math.max(0, build.syrupIds.length - free) * options.syrupCents + (build.caffeine ? options.caffeineCents : 0) + (build.electrolytes ? options.electrolyteCents : 0) + (build.milkId ? options.milkCents : 0);

/**
 * What a build adds to its size's price, and its words for the order. Null when it can't be made as it is.
 * `menuDrink`: the drink it started from; null for one built from nothing.
 */
export function priceBuild(options: BuilderOptions, build: Build, menuDrink: { recipe: Recipe; baseIds: string[] } | null): { addOnCents: number; words: string } | null {
  const { sugarFree } = build;
  const base = pick(options.bases, build.baseId);
  const allowed = menuDrink && [...menuDrink.baseIds, ...menuDrink.baseIds.map((id) => pick(options.bases, id)?.sugarFreeId)];
  if (!base || !isOffered(base, sugarFree) || (allowed && !allowed.includes(base.id))) return null;

  const named = (from: StyledOption[], ids: string[]) => ids.flatMap((id) => from.filter((o) => o.id === id && isOffered(o, sugarFree)).map((o) => o.name));
  const syrups = named(options.syrups, build.syrupIds);
  const toppings = named(options.toppings, build.toppingIds);
  const milk = build.milkId === null ? null : pick(options.milks, build.milkId);
  if (syrups.length !== build.syrupIds.length || toppings.length !== build.toppingIds.length || milk === undefined) return null;
  if (syrups.length < 1 || syrups.length > options.maxSyrups) return null;

  return {
    addOnCents: addOnCents(options, build, freeSyrups(options, menuDrink?.recipe)),
    words: [
      styleName(sugarFree),
      base.name,
      syrups.join(", "),
      toppings.length && `+ ${toppings.join(", ")}`,
      build.caffeine && "+ Caffeine",
      build.electrolytes && "+ Electrolytes",
      milk && `+ ${milk.name}`,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
