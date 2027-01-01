// What's in a drink, and the color of each thing, for the cup it's drawn in (lib/draw-cup.ts).
// colors on purpose: they're the drinks' own, not the site's.

/** By name. `syrups`: the first one sinks to the bottom. */
export type Mix = { base: string; syrups: string[]; toppings: string[] };

type Shelf<Thing> = Record<string, Thing>;

/** `liquid`: in the cup. `can`, `stripe`: what it's poured from, in the shop's own paint: never a brand's logo, lettering or label. */
export type Base = { liquid: string; can: string; stripe: string; shape: "can" | "slim" | "pitcher" };

const can = (liquid: string, color: string, stripe: string): Base => ({ liquid, can: color, stripe, shape: "can" });
const slim = (liquid: string, color: string, stripe: string): Base => ({ liquid, can: color, stripe, shape: "slim" });

const BASE_SHELVES: Record<string, Shelf<Base>> = {
  Soda: {
    Coke: can("#3B1A0E", "#C4212E", "#F7E3DC"),
    "Dr. Pepper": can("#4A1216", "#6B1528", "#E9B9A8"),
    "A&W Root Beer": can("#35180C", "#6A3A1C", "#F1C98B"),
    "Mt. Dew": can("#D3E452", "#2F8F3A", "#D8EC5A"),
    "Lemon-Lime Soda": can("#EEF6E2", "#14805A", "#F6E15C"),
    "Orange Soda": can("#FF8A22", "#D9590B", "#FFD9A0"),
    Fresca: can("#F1F5DC", "#1F7F88", "#F9B7B0"),
  },
  Lemonade: { Lemonade: { liquid: "#FAEDA6", can: "#FAE58A", stripe: "#F6C93B", shape: "pitcher" } },
  "Sparkling water": {
    "Sparkling Water": can("#EDF5F3", "#C9D6DB", "#FFFFFF"),
    "Blue Raspberry Sparkling Water": can("#BFE2F6", "#9CCBEB", "#FFFFFF"),
    "Cherry Lime Sparkling Water": can("#F6D3D2", "#F2AEB0", "#CFE58C"),
    "Strawberry Sparkling Water": can("#FAD3DA", "#F5A9B9", "#FFFFFF"),
  },
  Energy: {
    "Red Bull": slim("#F3DF8C", "#2B468F", "#DCE3EE"),
    "Coconut Berry Red Bull": slim("#CBDCF3", "#DCE7F2", "#5B86C5"),
    "Iced Vanilla Berry Red Bull": slim("#B9D9EE", "#A9D3EC", "#FFFFFF"),
    "White Peach Red Bull": slim("#FADCC2", "#F8C6A6", "#FFFFFF"),
    Alani: slim("#F8E9C8", "#F4D9A6", "#F0799F"),
    "Breezeberry Alani": slim("#CFE3F7", "#A9C6F0", "#F3A6CB"),
    "Cherry Twist Alani": slim("#F7CFD3", "#EE8E9B", "#FFE9C9"),
    "Dream Float Alani": slim("#F6E3D2", "#F7CDB0", "#B9A0E2"),
    "Pink Slush Alani": slim("#FBCFE0", "#F59DC2", "#FFFFFF"),
  },
  Lattes: { Latte: can("#C79E74", "#B98A5C", "#F6E7D0"), Chai: can("#C8925C", "#B5753C", "#F6E7D0") },
};

const SYRUP_SHELVES: Record<string, Shelf<string>> = {
  Fruit: {
    Strawberry: "#E93A55",
    Raspberry: "#C4174F",
    Cherry: "#B80F2C",
    Watermelon: "#FF5470",
    "Strawberry Peach": "#FF8269",
    Peach: "#FFAE78",
    "Passion Fruit": "#F0652B",
    Tangerine: "#FF7A26",
    Orange: "#FF8A1E",
    Mango: "#FFA928",
    Pineapple: "#FFD33A",
    Banana: "#FBE27A",
    Lime: "#B9DA3E",
    Kiwi: "#93BE3A",
    "Green Apple": "#78C43C",
    "Blue Raspberry": "#1C86DC",
    Berry: "#7D2C90",
    Blackberry: "#4B1E5E",
    "Prickly Pear": "#E0369A",
    Coconut: "#FBF4E6",
  },
  Sweet: {
    Vanilla: "#F6E4B0",
    "White Chocolate": "#F7EAD0",
    Caramel: "#C97B22",
    "Cotton Candy": "#F49BD0",
    Cupcake: "#F9BCD2",
    "Cake Batter": "#F7DF9A",
    "Cookie Dough": "#DDBB8B",
    "Cookie Butter": "#B9783E",
    Cheesecake: "#F8E8B8",
    "Cinnamon Roll": "#C98D57",
    "Brown Sugar Cinnamon": "#9C5A2A",
    "Toasted Marshmallow": "#F0DDC0",
    "Strawberry Shortcake": "#F78CA0",
    "Raspberry Torte": "#B92A5A",
    "Blueberry Muffin": "#6F6FC9",
    "Pumpkin Pie": "#D9742B",
    "Pumpkin Cheesecake": "#F0A860",
    Lavender: "#B9A0E2",
    "Sour Gummy Worm": "#9AD63C",
    "Sour Rainbow Belt": "#F2589E",
  },
};

/** Something the shop added after this was written. */
const NEW_BASE = can("#F4F1E4", "#D8D2C2", "#FFFFFF");
const NEW_SYRUP = "#F6B9C9";
const MORE = "More";

const findIn = <Thing,>(shelves: Record<string, Shelf<Thing>>, name: string) => Object.values(shelves).find((shelf) => name in shelf)?.[name];

/** "Coke Zero" looks like Coke. */
const plain = (base: string) => base.replace(/ (Zero|Sugar Free)$/, "");

export const baseCalled = (name: string) => findIn(BASE_SHELVES, plain(name)) ?? NEW_BASE;
export const syrupColor = (name: string) => findIn(SYRUP_SHELVES, name) ?? NEW_SYRUP;

/** The options on their shelves, each in the shelf's own order; what has no shelf yet comes last. */
function shelved<Option extends { name: string }>(shelves: Record<string, Shelf<unknown>>, options: Option[], key: (name: string) => string) {
  const known = Object.entries(shelves).map(([shelf, things]) => {
    const order = Object.keys(things);
    return { shelf, options: options.filter((o) => key(o.name) in things).sort((a, b) => order.indexOf(key(a.name)) - order.indexOf(key(b.name))) };
  });
  const others = options.filter((o) => !findIn(shelves, key(o.name)));
  return [...known, { shelf: MORE, options: others }].filter((s) => s.options.length);
}
export const baseShelves = <Option extends { name: string }>(options: Option[]) => shelved(BASE_SHELVES, options, plain);
export const syrupShelves = <Option extends { name: string }>(options: Option[]) => shelved(SYRUP_SHELVES, options, (name) => name);
