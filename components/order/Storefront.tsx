"use client";

import { type ReactNode, useRef, useState } from "react";
import { backdropsFor } from "@/lib/backdrop";
import { menuParts, type Wall } from "@/lib/menu";
import type { Product } from "@/lib/pricing";
import { Board } from "../Board";
import { Button } from "../Button";
import { Pill } from "../Choices";
import { FilterBox, SearchBox } from "../form";
import { Section } from "../Page";
import Sign from "../Sign";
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
const START = { search: "", partId: ALL, sort: "featured" as Sort };

/** What's sold out goes last. */
const inOrder = (products: Product[], sort: Sort = "featured") => [...products].sort((a, b) => Number(b.available) - Number(a.available) || SORTS[sort].by(a, b));

/** `opensWith`: a drink's id, or "new": the customizer is open on it from the start. `children`: the page's title. */
export default function Storefront({ opensWith, children }: { opensWith?: string; children: ReactNode }) {
  const { shop } = useCart();
  const { products, builder } = shop;
  const parts = menuParts(shop);
  const [look, setLook] = useState(START);
  /** The drink being customized, or "new" for one from nothing. */
  const [building, setBuilding] = useState<Product | "new" | null>(() => (opensWith === "new" ? "new" : (products.find((p) => p.id === opensWith && p.custom && p.available) ?? null)));
  const canBuild = builder && building;

  function stopBuilding() {
    setBuilding(null);
    // Or a refresh would open it again.
    if (opensWith) window.history.replaceState(null, "", "/order");
  }

  const barRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  /** The results start right under the bar. While somebody types, the page only moves when it's already past their start. */
  function change(changes: Partial<typeof START>) {
    setLook({ ...look, ...changes });
    const [bar, results] = [barRef.current, resultsRef.current];
    if (!bar || !results) return;
    const away = results.getBoundingClientRect().top - bar.offsetHeight - parseFloat(getComputedStyle(bar).top);
    if (away < 0 || changes.search === undefined) window.scrollBy({ top: away, behavior: "auto" });
  }

  const wanted = look.search.trim().toLowerCase();
  const part = parts.find((p) => p.id === look.partId);
  const shown = part ? [part] : parts;
  const isInOrder = !wanted && look.sort === START.sort;
  const found = inOrder(
    shown.flatMap((p) => p.boards.flatMap((b) => b.drinks)).filter((p) => `${p.name}\n${p.description ?? ""}`.toLowerCase().includes(wanted)),
    look.sort,
  );
  const wall = part?.wall ?? "pink";
  const choices = [{ id: ALL, label: "All" }, ...parts];

  function cards(drinks: Product[], onWall: Wall) {
    const backdrops = backdropsFor(drinks, onWall);
    return (
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {drinks.map((p, i) => (
          <li key={p.id} className="grid">
            <ProductCard product={p} backdrop={backdrops[i]} onCustomize={builder && p.custom ? () => setBuilding(p) : undefined} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className="wall wall-pink">
        <div className="container mx-auto px-4 pt-10 pb-12 md:pt-16">
          {children}
          {builder && (
            <Board className="mt-8 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
              <div>
                <Title as="h2" look="section">
                  Build Your Own
                </Title>
                <p className="mt-1.5 text-ash">Pick your base, flavors, sugar-free option &amp; add-ons.</p>
              </div>
              <Button onClick={() => setBuilding("new")}>Start building</Button>
            </Board>
          )}
        </div>
      </div>

      <div ref={barRef} className="glass sticky top-18 z-30 border-y border-border">
        <div className="container mx-auto flex flex-wrap items-center gap-2.5 px-4 py-2.5">
          <ul className="hidden gap-2 lg:flex">
            {choices.map((c) => (
              <li key={c.id}>
                <Pill onClick={() => change({ partId: c.id })} picked={look.partId === c.id}>
                  {c.label}
                </Pill>
              </li>
            ))}
          </ul>
          <div className="flex min-w-full flex-1 lg:min-w-0">
            <SearchBox label="Search drinks" value={look.search} onChange={(search) => change({ search })} />
          </div>
          <div className="flex-1 lg:hidden">
            <FilterBox label="Part of the menu" value={look.partId} options={choices.map((c) => ({ value: c.id, label: c.id === ALL ? "All drinks" : c.label }))} onChange={(partId) => change({ partId })} />
          </div>
          <div className="flex-1 lg:flex-none">
            <FilterBox label="Sort drinks" value={look.sort} options={SORT_OPTIONS} onChange={(sort) => change({ sort })} />
          </div>
        </div>
      </div>

      <div ref={resultsRef}>
        {isInOrder ? (
          shown.map((p, i) => (
            <Section key={p.id} ground={p.wall} first={i === 0}>
              <div className="space-y-14">
                {p.boards.map((b) => (
                  <section key={b.name} aria-label={b.name}>
                    <div className="mb-6">
                      <Sign as="h2" look="part" color={b.color}>
                        {b.name}
                      </Sign>
                    </div>
                    {cards(inOrder(b.drinks), p.wall)}
                  </section>
                ))}
              </div>
            </Section>
          ))
        ) : (
          <Section ground={wall} first>
            <h2 className="sr-only">Drinks</h2>
            {found.length ? (
              <>
                <p role="status" className="sign-label mb-6">
                  {found.length} {found.length === 1 ? "drink" : "drinks"}
                </p>
                {cards(found, wall)}
              </>
            ) : (
              <Board className="p-10 text-center">
                <p role="status" className="mb-5 text-lg text-ash">
                  No drinks match your search.
                </p>
                <Button look="line" onClick={() => change(START)}>
                  Clear filters
                </Button>
              </Board>
            )}
          </Section>
        )}
      </div>

      <CartDrawer />
      <SoldOut />
      {canBuild && <DrinkBuilder options={builder.options} drink={builder.drink} from={building === "new" ? undefined : building} menu={products} onClose={stopBuilding} />}
    </>
  );
}
