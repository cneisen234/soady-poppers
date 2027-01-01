"use client";

import Link from "next/link";
import { useState } from "react";
import type { MenuPart } from "@/lib/menu";
import type { Mix } from "@/lib/mix";
import Cup from "./Cup";
import { FilterBox } from "./form";

export type OnShelf = { id: string; name: string; description: string | null; mix: Mix | null };
type Shelf = Pick<MenuPart, "id" | "label"> & { price: string; drinks: OnShelf[] };

/** Some of each part of the menu, in their cups on the shop's pine shelf. Each one opens in the customizer. */
export default function DrinkShelf({ shelves }: { shelves: Shelf[] }) {
  const [pickedId, setPickedId] = useState(shelves[0]?.id);
  const shelf = shelves.find((s) => s.id === pickedId);
  if (!shelf) return null;
  return (
    <>
      <div role="group" aria-label="Part of the menu" className="hidden flex-wrap gap-1.5 lg:flex">
        {shelves.map((s) => (
          <button type="button" key={s.id} className="tab" aria-pressed={s.id === pickedId} onClick={() => setPickedId(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="lg:hidden">
        <FilterBox label="Part of the menu" value={pickedId} options={shelves.map((s) => ({ value: s.id, label: s.label }))} onChange={setPickedId} />
      </div>
      <p className="mt-4 font-display text-lg font-semibold text-pine">{shelf.price}</p>
      <ul className="shelf shelf-cups mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
        {shelf.drinks.map((d) => (
          <li key={d.id}>
            <Link href={`/order?drink=${d.id}`} className="group block text-center">
              <span className="relative block">
                <span className="pine -bottom-4" />
                <span className="cup-shadow relative z-2 mx-auto block w-31 transition-transform group-hover:-translate-y-1 lg:w-36">
                  <Cup mix={d.mix} />
                </span>
              </span>
              <span className="mt-9 block font-display text-lg leading-tight font-semibold">{d.name}</span>
              {d.description && <span className="mt-1 block text-[0.95rem] leading-snug text-ash">{d.description}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
