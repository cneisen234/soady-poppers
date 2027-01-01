// How the shop's categories are grouped, on the menu and on the home page's shelf. The drinks, what's in them and their
// prices come from the database.

import type { Mix } from "@/lib/mix";
import { formatShort } from "@/lib/money";
import type { Product, Shop, Variation } from "@/lib/pricing";

/** What color a board's sign is painted in. */
export type SignColor = "green" | "berry" | "orange" | "blue";

/** What color a wall is painted in. */
export type Wall = "green" | "yellow" | "pink" | "blue" | "latte";

/** `name`: as it is in the database. `base`: what its drinks are made on, for the ones that don't say so themselves. */
type Category = { name: string; color: SignColor; base?: string };

type MenuSection = {
  /** Also its anchor on the page. */
  id: string;
  /** In the bar that jumps to it, and on the home page. */
  label: string;
  title: string;
  /** What the shop's own board says about it. */
  says?: string;
  /** What its drinks stand in front of: the color of its own menu board. */
  wall: Wall;
  categories: Category[];
};

const SECTIONS: MenuSection[] = [
  {
    id: "dirty-soda",
    label: "Dirty Soda",
    title: "Dirty Soda",
    wall: "blue",
    categories: [
      { name: "Coke Creations", color: "berry" },
      { name: "Mt. Dew Magic", color: "green" },
      { name: "Citrus Sips", color: "green" },
      { name: "Dr. Pepper Delights", color: "berry" },
      { name: "Orange Oasis", color: "orange" },
    ],
  },
  {
    id: "lemonade",
    label: "Lemonade",
    title: "Fresh-Squeezed Lemonade",
    says: "Over 20 flavors for a custom one. Two are included, extras available.",
    wall: "yellow",
    categories: [
      { name: "Flavored Lemonade", color: "orange", base: "Lemonade" },
      { name: "Dirty Lemonade", color: "berry", base: "Lemonade" },
      { name: "Classic Lemonade", color: "green", base: "Lemonade" },
    ],
  },
  { id: "energy", label: "Energy", title: "Main Character Energy", says: "Made with energy drinks", wall: "pink", categories: [{ name: "Main Character Energy", color: "blue" }] },
  { id: "fizzy", label: "Fizzy Fix", title: "Fizzy Fix", says: "Made with sparkling water", wall: "green", categories: [{ name: "Fizzy Fix", color: "green" }] },
  {
    id: "lattes",
    label: "Lattes",
    title: "Not Feelin’ Fizzy?",
    wall: "latte",
    categories: [
      { name: "Iced Lattes", color: "orange", base: "Latte" },
      { name: "Chai Lattes", color: "orange", base: "Chai" },
    ],
  },
];

/** Drinks without a category, and categories that aren't in a part above. */
const MORE_DRINKS = "More Drinks";

/** Big Poppa's, last on the menu page. */
export const POPCORN_SECTION = { id: "popcorn", label: "Popcorn" };

/** From the shop's own board: the drink that started it all. */
export const SIGNATURE: { name: string; says: string; holds: string[]; note: string; mix: Mix } = {
  name: "Marlee-Boo Barbie",
  says: "The drink that started it all!",
  holds: ["Double strawberry", "Cream", "Edible glitter"],
  note: "Sugar-free only. Available with sparkling water or energy base.",
  mix: { base: "Sparkling Water", syrups: ["Strawberry"], toppings: ["Cream", "Edible Glitter"] },
};

export const baseOfCategory = (name: string | undefined) => SECTIONS.flatMap((s) => s.categories).find((c) => c.name === name)?.base;

type Board = Category & { price: string; drinks: Product[] };
export type MenuPart = Omit<MenuSection, "categories"> & { boards: Board[] };

/** The menu shows what a size always costs; a sale shows where it's ordered. */
const usual = (v: Variation) => formatShort(v.priceCents + (v.sale?.offCents ?? 0));

/** "Basic, 16 oz, $6. Bougie, 32 oz, $8": every drink on one board costs the same. */
const priceOf = ([first]: Product[]) => first.variations.map((v) => `${v.name.replaceAll(" · ", ", ")}, ${usual(v)}`).join(". ");

/** Every drink the shop has is on one of these, whatever categories it makes in Pilot Light. */
export function menuParts({ products, categories }: Shop): MenuPart[] {
  const categoryOf = (p: Product) => categories.find((c) => c.id === p.categoryId)?.name ?? MORE_DRINKS;
  const planned = SECTIONS.flatMap((s) => s.categories.map((c) => c.name));
  const others = [...new Set([...categories.map((c) => c.name), MORE_DRINKS])].filter((name) => !planned.includes(name));
  const more: MenuSection = { id: "more", label: "More", title: MORE_DRINKS, wall: "pink", categories: others.map((name) => ({ name, color: "green" })) };
  return [...SECTIONS, more].flatMap(({ categories, ...part }) => {
    const boards = categories.flatMap((c) => {
      const drinks = products.filter((p) => categoryOf(p) === c.name && p.variations.length);
      return drinks.length ? [{ ...c, drinks, price: priceOf(drinks) }] : [];
    });
    return boards.length ? [{ ...part, boards }] : [];
  });
}

/** Some of a part's drinks: the first of each board, then the second of each, and so on. */
export function aFew({ boards }: MenuPart, most: number): { product: Product; price: string }[] {
  const longest = Math.max(...boards.map((b) => b.drinks.length));
  return Array.from({ length: longest }, (_, i) => boards.flatMap(({ drinks, price }) => (drinks[i] ? [{ product: drinks[i], price }] : []))).flat().slice(0, most);
}
