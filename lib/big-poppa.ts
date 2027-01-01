// Big Poppa's Kettle Corn, the shop's own popcorn brand (app/big-poppas), from its shelf signs and the Elite Eats label.

/** `color`: its class in globals.css. `photo`: of that popcorn, in the boombox's speakers. */
export type Flavor = { name: string; color: FlavorColor; photo?: string };
type FlavorColor = "flavor-corn" | "flavor-lime" | "flavor-cherry" | "flavor-cyan" | "flavor-purple" | "flavor-yellow" | "flavor-blue" | "flavor-toast" | "flavor-orange" | "flavor-gold";

const elite: Flavor = { name: "Elite Eats", color: "flavor-gold", photo: "/elite-eats.webp" };

const flavors: Flavor[] = [
  { name: "Original Kettle", color: "flavor-corn", photo: "/big-poppa/original-kettle.webp" },
  { name: "Caramel Apple", color: "flavor-lime", photo: "/big-poppa/caramel-apple.webp" },
  { name: "Choco Cherry", color: "flavor-cherry", photo: "/big-poppa/choco-cherry.webp" },
  { name: "Big Apple", color: "flavor-cyan" },
  { name: "Dill With It", color: "flavor-purple" },
  { name: "Birthday Bash", color: "flavor-yellow" },
  { name: "Bomb Pop", color: "flavor-blue", photo: "/big-poppa/bomb-pop.webp" },
  { name: "S’mores", color: "flavor-toast" },
  { name: "Caramel Cheddar", color: "flavor-orange" },
  elite,
];

export const bigPoppa = {
  intro: "Popped fresh and hand-bagged right in the shop.",
  tagline: "Fresh Batch. Big Flavor.",
  facebook: "https://www.facebook.com/bpkettlecorn/",
  flavors,
  /** The ones on the home page and the menu. */
  aFew: ["Caramel Apple", "Choco Cherry", "Bomb Pop"].flatMap((name) => flavors.find((f) => f.name === name) ?? []),
  elite: { ...elite, desc: "Loaded gourmet mixes: chocolate, nuts and caramel corn, hand-packed in fresh batches." },
};
