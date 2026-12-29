// Big Poppa's Kettle Corn, the shop's own popcorn brand (app/big-poppas), from its shelf signs and the Elite Eats label.

export type Neon = "cyan" | "lime" | "pink" | "purple" | "yellow" | "gold";

const flavors: { name: string; color: Neon }[] = [
  { name: "Original Kettle", color: "yellow" },
  { name: "Caramel Apple", color: "lime" },
  { name: "Choco Cherry", color: "pink" },
  { name: "Big Apple", color: "cyan" },
  { name: "Dill With It", color: "purple" },
  { name: "Birthday Bash", color: "yellow" },
  { name: "Bomb Pop", color: "cyan" },
  { name: "S'mores", color: "pink" },
  { name: "Caramel Cheddar", color: "yellow" },
];

export const bigPoppa = {
  intro: "Small-batch kettle corn with an attitude — popped fresh and hand-bagged right in the shop.",
  tagline: "Fresh Batch. Big Flavor.",
  facebook: "https://www.facebook.com/bpkettlecorn/",
  flavors,
  /** The ones on the home page and the menu. */
  mainFlavors: flavors.slice(0, 4),
  elite: {
    name: "Elite Eats",
    tagline: "Fresh Batch · Big Flavor",
    desc: "The premium reserve. Loaded gourmet mixes — chocolate, nuts and caramel corn — hand-packed in fresh batches.",
  },
};
