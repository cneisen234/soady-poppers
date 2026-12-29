// How the menu page groups the shop's categories. The drinks, their descriptions and prices come from the database.

export type Accent = "pink" | "teal" | "lemon" | "magenta" | "pine";

export type MenuSection = {
  /** Also its anchor on the page. */
  id: string;
  /** In the bar that jumps to it. */
  label: string;
  eyebrow?: string;
  title: string;
  onPaper?: boolean;
  /** `category`: its name in the database. */
  groups: { category: string; accent: Accent }[];
  note?: string;
};

export const TOP_SELLER = { name: "Orange You Glad", desc: "Orange soda · Vanilla · Cream · Cold Foam" };

export const menuSections: MenuSection[] = [
  {
    id: "dirty-soda",
    label: "Dirty Soda",
    eyebrow: "Loaded pop",
    title: "Dirty Soda",
    groups: [
      { category: "Coke Creations", accent: "magenta" },
      { category: "Mt. Dew Magic", accent: "pine" },
      { category: "Citrus Sips", accent: "lemon" },
      { category: "Dr. Pepper Delights", accent: "pink" },
      { category: "Orange Oasis", accent: "teal" },
    ],
  },
  {
    id: "lemonade",
    label: "Lemonade",
    eyebrow: "Squeezed fresh",
    title: "Fresh-Squeezed Lemonade",
    onPaper: true,
    groups: [
      { category: "Classic Lemonade", accent: "teal" },
      { category: "Flavored Lemonade", accent: "lemon" },
      { category: "Dirty Lemonade", accent: "pink" },
    ],
    note: "Custom flavor? Over 20 options — two flavors included, extras available.",
  },
  {
    id: "energy",
    label: "Energy",
    eyebrow: "⚡ Made with energy drinks",
    title: "Main Character Energy",
    groups: [{ category: "Main Character Energy", accent: "teal" }],
  },
  {
    id: "fizzy",
    label: "Fizzy Fix",
    eyebrow: "Sparkling water base",
    title: "Fizzy Fix",
    onPaper: true,
    groups: [{ category: "Fizzy Fix", accent: "pink" }],
  },
  {
    id: "lattes",
    label: "Lattes",
    eyebrow: "Not feelin' fizzy?",
    title: "Iced & Chai Lattes",
    groups: [
      { category: "Iced Lattes", accent: "lemon" },
      { category: "Chai Lattes", accent: "teal" },
    ],
  },
];

/** Drinks without a category, and categories that aren't in a part above. */
export const MORE_DRINKS = "More Drinks";

/** Big Poppa's, last on the menu page. */
export const POPCORN_SECTION = { id: "popcorn", label: "Popcorn" };
