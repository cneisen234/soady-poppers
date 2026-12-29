"use client";

// The cart: which size of which drink, regular or sugar-free, how it was built, and how many. It's kept on this device,
// and brought back in line with the shop each time a page loads (something sold out, a new price).

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { type CartLine, type PricedLine, priceLine, type Shop } from "@/lib/pricing";

const STORAGE_KEY = "soady-cart";

/** `name`: the drink's, to say what's gone once it isn't sold any more. */
type CartItem = CartLine & { name: string };

export type EnrichedItem = CartItem &
  PricedLine & {
    /** "Sugar-free · 32 oz" */
    size: string;
    /** Everything in a built drink. */
    built: string | null;
  };

type CartContextValue = {
  /** The shop as this page loaded it. */
  shop: Shop;
  /** Its lines with today's names and prices. */
  enriched: EnrichedItem[];
  count: number;
  subtotalCents: number;
  /** One more of a drink from the menu, or of one that was built. */
  add: (line: Omit<CartItem, "qty">) => void;
  /** As many as there are; none removes the line. */
  setQty: (line: CartItem, qty: number) => void;
  clear: () => void;
  /** There isn't another one of it. */
  isFull: (productId: string) => boolean;
  /** What was in the cart and can't be had any more. */
  soldOut: string[];
  forgetSoldOut: () => void;
  /** What this device kept is in it. */
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export const lineKey = ({ variationId, sugarFree, build }: Omit<CartLine, "qty">) => JSON.stringify([variationId, sugarFree, build]);

const leftOf = ({ products }: Shop, productId: string) => products.find((p) => p.id === productId)?.left ?? Infinity;

/** `items` with this many of a line, in its place: as many as there are beside the drink's other lines. */
function withQty(shop: Shop, items: CartItem[], line: Omit<CartItem, "qty">, wanted: number): CartItem[] {
  const key = lineKey(line);
  const others = items.filter((i) => lineKey(i) !== key);
  const priced = priceLine(shop, { ...line, qty: 1 });
  const taken = others.reduce((n, i) => n + (priceLine(shop, i)?.productId === priced?.productId ? i.qty : 0), 0);
  const qty = priced ? Math.min(Math.floor(wanted), leftOf(shop, priced.productId) - taken) : 0;
  if (!(qty > 0)) return others;
  const item = { ...line, qty };
  return others.length < items.length ? items.map((i) => (lineKey(i) === key ? item : i)) : [...items, item];
}

/** A cart from before December 2026 kept the pick in its line's id, and a build as `custom`. */
type Kept = Partial<CartItem> & { lineId?: string; productName?: string; custom?: CartItem["build"] };

function fromKept(kept: Kept): CartItem | null {
  const { variationId, qty, lineId = "" } = kept;
  if (typeof variationId !== "string" || typeof qty !== "number") return null;
  const build = kept.build ?? kept.custom ?? null;
  const sugarFree = kept.sugarFree ?? (lineId.endsWith(":sf") ? true : lineId.endsWith(":reg") ? false : null);
  return {
    variationId,
    qty,
    sugarFree: build ? null : sugarFree,
    build: build && { sugarFree: build.sugarFree, baseId: build.baseId, syrupIds: build.syrupIds, toppingIds: build.toppingIds, caffeine: build.caffeine, electrolytes: build.electrolytes, milkId: build.milkId },
    name: kept.name ?? kept.productName ?? "A drink",
  };
}

/** What this device kept, as the shop is now. */
function reconcile(shop: Shop, kept: unknown): { items: CartItem[]; soldOut: string[] } {
  let items: CartItem[] = [];
  const soldOut: string[] = [];
  for (const it of Array.isArray(kept) ? (kept as Kept[]) : []) {
    const item = it && fromKept(it);
    if (!item) continue;
    const key = lineKey(item);
    items = withQty(shop, items, item, (items.find((i) => lineKey(i) === key)?.qty ?? 0) + item.qty);
    if (!items.some((i) => lineKey(i) === key)) soldOut.push(item.name);
  }
  return { items, soldOut };
}

export function CartProvider({ shop, children }: { shop: Shop; children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const kept = localStorage.getItem(STORAGE_KEY);
      if (kept) {
        const now = reconcile(shop, JSON.parse(kept));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the server can't know what this device kept
        setItems(now.items);
        if (now.soldOut.length) setSoldOut(now.soldOut);
      }
    } catch (err) {
      console.error("[cart] What this device kept couldn't be read, so the cart starts empty:", err);
    }
    setHydrated(true);
  }, [shop]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error("[cart] This device wouldn't keep the cart:", err);
    }
  }, [items, hydrated]);

  const setQty = useCallback((line: CartItem, qty: number) => setItems((now) => withQty(shop, now, { variationId: line.variationId, sugarFree: line.sugarFree, build: line.build, name: line.name }, qty)), [shop]);
  const add = useCallback((line: Omit<CartItem, "qty">) => setItems((now) => withQty(shop, now, line, (now.find((i) => lineKey(i) === lineKey(line))?.qty ?? 0) + 1)), [shop]);
  const clear = useCallback(() => setItems([]), []);
  const forgetSoldOut = useCallback(() => setSoldOut([]), []);

  const enriched = useMemo<EnrichedItem[]>(
    () =>
      items.flatMap((it) => {
        const priced = priceLine(shop, it);
        if (!priced) return [];
        const { details, variationName } = priced;
        return [{ ...it, ...priced, size: it.build || !details ? variationName : `${details} · ${variationName}`, built: it.build && details }];
      }),
    [shop, items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      shop,
      enriched,
      count: enriched.reduce((n, i) => n + i.qty, 0),
      subtotalCents: enriched.reduce((n, i) => n + i.lineTotalCents, 0),
      add,
      setQty,
      clear,
      isFull: (productId) => enriched.reduce((n, i) => n + (i.productId === productId ? i.qty : 0), 0) >= leftOf(shop, productId),
      soldOut,
      forgetSoldOut,
      hydrated,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }),
    [shop, enriched, add, setQty, clear, soldOut, forgetSoldOut, hydrated, isOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
