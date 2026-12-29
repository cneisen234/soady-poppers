"use client";

import { useState } from "react";
import { MORE_DRINKS } from "@/lib/menu";
import type { Product } from "@/lib/pricing";
import { Button } from "../Button";
import { cardLook } from "../Card";
import { Pill } from "../Choices";
import { FilterBox, SearchBox } from "../form";
import Title from "../Title";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartProvider";
import DrinkBuilder from "./DrinkBuilder";
import ProductCard from "./ProductCard";
import SoldOut from "./SoldOut";

const lowest = (p: Product) => Math.min(...p.variations.map((v) => v.priceCents));
const SORTS = {
  featured: { label: "Featured", by: () => 0 },
  "name-asc": { label: "Name: A–Z", by: (a: Product, b: Product) => a.name.localeCompare(b.name) },
  "name-desc": { label: "Name: Z–A", by: (a: Product, b: Product) => b.name.localeCompare(a.name) },
  "price-asc": { label: "Price: Low–High", by: (a: Product, b: Product) => lowest(a) - lowest(b) },
  "price-desc": { label: "Price: High–Low", by: (a: Product, b: Product) => lowest(b) - lowest(a) },
};
type Sort = keyof typeof SORTS;
const SORT_OPTIONS = (Object.keys(SORTS) as Sort[]).map((value) => ({ value, label: SORTS[value].label }));

const ALL = "all";
const START = { search: "", category: ALL, sort: "featured" as Sort };

/** What's sold out goes last. */
const inOrder = (products: Product[], sort: Sort = "featured") => [...products].sort((a, b) => Number(b.available) - Number(a.available) || SORTS[sort].by(a, b));

export default function Storefront() {
  const { shop } = useCart();
  const { categories, products, builder } = shop;
  const [look, setLook] = useState(START);
  /** The drink being customized, or "new" for one from nothing. */
  const [building, setBuilding] = useState<Product | "new" | null>(null);

  // A shorter list would leave the page scrolled past its end.
  function change(changes: Partial<typeof START>) {
    setLook({ ...look, ...changes });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const wanted = look.search.trim().toLowerCase();
  const isAll = !wanted && look.category === ALL && look.sort === START.sort;
  const found = inOrder(
    products.filter((p) => (look.category === ALL || p.categoryId === look.category) && `${p.name}\n${p.description ?? ""}`.toLowerCase().includes(wanted)),
    look.sort,
  );
  const groups = [...categories.map((c) => ({ ...c, drinks: inOrder(products.filter((p) => p.categoryId === c.id)) })), { id: "more", name: MORE_DRINKS, drinks: inOrder(products.filter((p) => !p.categoryId)) }].filter((g) => g.drinks.length);

  const cards = (drinks: Product[]) => (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {drinks.map((p) => (
        <li key={p.id} className="grid">
          <ProductCard product={p} onCustomize={builder && p.custom ? () => setBuilding(p) : undefined} />
        </li>
      ))}
    </ul>
  );
  const sortBox = <FilterBox label="Sort drinks" value={look.sort} options={SORT_OPTIONS} onChange={(sort) => change({ sort })} />;

  return (
    <>
      <div className="glass sticky top-18 z-30 border-b border-border">
        <div className="container mx-auto space-y-2.5 px-4 py-2.5">
          <div className="flex gap-2.5">
            <SearchBox label="Search drinks" value={look.search} onChange={(search) => change({ search })} />
            <div className="hidden sm:block">{sortBox}</div>
          </div>
          <ul className="no-scrollbar hidden gap-2 overflow-x-auto sm:flex">
            {[{ id: ALL, name: "All" }, ...categories].map((c) => (
              <li key={c.id}>
                <Pill onClick={() => change({ category: c.id })} picked={look.category === c.id}>
                  {c.name}
                </Pill>
              </li>
            ))}
          </ul>
          <div className="flex gap-2.5 sm:hidden">
            <FilterBox label="Filter by category" value={look.category} options={[{ value: ALL, label: "All categories" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} onChange={(category) => change({ category })} />
            {sortBox}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {builder && (
          <button type="button" onClick={() => setBuilding("new")} className={`${cardLook({ candy: true })} mb-8 flex w-full flex-col gap-4 p-5 text-left sm:flex-row sm:items-center`}>
            <span aria-hidden="true" className="text-4xl">
              🥤
            </span>
            <span className="flex-1">
              <span className="block font-display text-xl sm:text-2xl">Build Your Own</span>
              <span className="block text-sm text-ash">Pick your base, flavors, sugar-free option &amp; add-ons.</span>
            </span>
            <span className="btn-pop btn-small self-start sm:self-auto">Start building →</span>
          </button>
        )}

        {isAll ? (
          <div className="space-y-14">
            {groups.map((g) => (
              <section key={g.id} aria-label={g.name}>
                <div className="mb-6">
                  <Title as="h2" look="section">
                    {g.name}
                  </Title>
                </div>
                {cards(g.drinks)}
              </section>
            ))}
          </div>
        ) : (
          <>
            <h2 className="sr-only">Drinks</h2>
            {found.length ? (
              <>
                <p role="status" className="mb-6 text-sm text-stone">
                  {found.length} {found.length === 1 ? "drink" : "drinks"}
                </p>
                {cards(found)}
              </>
            ) : (
              <div className="py-16 text-center">
                <p role="status" className="mb-5 text-lg text-ash">
                  No drinks match your search.
                </p>
                <Button look="line" onClick={() => change(START)}>
                  Clear filters
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <CartDrawer />
      <SoldOut />
      {builder && building && <DrinkBuilder options={builder.options} drink={builder.drink} from={building === "new" ? undefined : building} onClose={() => setBuilding(null)} />}
    </>
  );
}
