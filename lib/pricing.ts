// What an order costs: worked out here alone, for the page and for the checkout, from the shop as it is in the database.

import type { WeekHours } from "@/lib/dates";
import { type Build, type BuilderOptions, priceBuild, type Recipe, styleName } from "@/lib/drinks";
import type { Mix } from "@/lib/mix";
import { deliveryFeeCents, type DeliveryFees, type FulfillmentMethod } from "@/lib/fulfillment";

/** 100%, in basis points. */
const WHOLE_BPS = 10_000;

export type Variation = {
  id: string;
  name: string;
  /** What it costs now, with the sale taken off. */
  priceCents: number;
  sale: { id: string; name: string; offCents: number } | null;
  available: boolean;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  imageUrl: string | null;
  available: boolean;
  /** How many are left, when the shop counts them. */
  left: number | null;
  /** Null for the shop's own rate; 0 for no tax. */
  taxRateBps: number | null;
  variations: Variation[];
  /** Regular, sugar-free, or the customer's pick; null where it isn't a question. */
  style: "regular" | "sugar-free" | "either" | null;
  /** Set when it can be customized: what it comes with, and the bases it can be made on. */
  custom: { recipe: Recipe; baseIds: string[] } | null;
  /** What its cup is filled with; null when the shop never said. */
  mix: Mix | null;
};

export type Settings = DeliveryFees & {
  acceptingOrders: boolean;
  pausedMessage: string;
  taxRateBps: number;
  hours: WeekHours;
  deliveryEnabled: boolean;
  deliveryHours: WeekHours;
};

export type Shop = {
  settings: Settings;
  categories: { id: string; name: string }[];
  products: Product[];
  /** The drink that's built from nothing (its sizes are what it costs), and what can go in it; null when it isn't sold. */
  builder: { drink: Product; options: BuilderOptions } | null;
};

/** `sugarFree`: the pick on a drink that comes either way. `build`: for a drink that was built or customized. */
export type CartLine = { variationId: string; qty: number; sugarFree: boolean | null; build: Build | null };

export type PricedLine = {
  productId: string;
  variationId: string;
  productName: string;
  variationName: string;
  /** What the shop has to know to make it: "Sugar-free", or everything that goes in a built one. */
  details: string | null;
  unitPriceCents: number;
  qty: number;
  lineTotalCents: number;
  sale: { id: string; offCents: number } | null;
  taxRateBps: number;
  taxCents: number;
};

export const allDrinks = ({ products, builder }: Shop) => (builder ? [...products, builder.drink] : products);

function findSize(shop: Shop, variationId: string) {
  for (const product of allDrinks(shop)) {
    const variation = product.variations.find((v) => v.id === variationId);
    if (variation) return { product, variation };
  }
}

/** A line at today's price, before tax. Null when it can't be sold as it is. */
export function priceLine(shop: Shop, { variationId, qty, sugarFree, build }: CartLine): PricedLine | null {
  const { product, variation } = findSize(shop, variationId) ?? {};
  if (!product?.available || !variation?.available || !Number.isInteger(qty) || qty <= 0) return null;
  const isBuilt = product === shop.builder?.drink;
  if (isBuilt !== Boolean(build) && !(build && product.custom)) return null;
  const built = build && shop.builder ? priceBuild(shop.builder.options, build, product.custom) : null;
  if (build && !built) return null;
  if (build && product.style && product.style !== "either" && (product.style === "sugar-free") !== build.sugarFree) return null;
  if (!build && product.style === "either" && sugarFree === null) return null;

  const unitPriceCents = variation.priceCents + (built?.addOnCents ?? 0);
  return {
    productId: product.id,
    variationId,
    productName: product.name,
    variationName: variation.name,
    details: built?.words ?? (product.style === "either" && sugarFree !== null ? styleName(sugarFree) : null),
    unitPriceCents,
    qty,
    lineTotalCents: unitPriceCents * qty,
    sale: variation.sale,
    taxRateBps: product.taxRateBps ?? shop.settings.taxRateBps,
    taxCents: 0,
  };
}

/** The drinks the shop counts that the lines want more of than there is. */
export function shortOn(shop: Shop, lines: { productId: string; qty: number }[]): { productId: string; name: string; left: number }[] {
  return allDrinks(shop).flatMap(({ id, name, left }) => {
    const wanted = lines.filter((l) => l.productId === id).reduce((n, l) => n + l.qty, 0);
    return left !== null && wanted > left ? { productId: id, name, left } : [];
  });
}

export type Coupon = { code: string; kind: "percent" | "fixed"; bps: number; amountCents: number };
/** The two don't add up: the customer gets the better one. */
export type Discounts = { vendorBps: number; coupon: Coupon | null };
export const NO_DISCOUNTS: Discounts = { vendorBps: 0, coupon: null };

export const normalizeCode = (code: string) => code.trim().toUpperCase();

/** A share in basis points, in whole cents. */
export const partOf = (cents: number, bps: number) => Math.round((cents * bps) / WHOLE_BPS);

function discountFor(subtotalCents: number, { vendorBps, coupon }: Discounts): { discountCents: number; couponCode: string | null } {
  const vendor = partOf(subtotalCents, vendorBps);
  const byCoupon = !coupon ? 0 : coupon.kind === "fixed" ? coupon.amountCents : partOf(subtotalCents, coupon.bps);
  return { discountCents: Math.min(subtotalCents, Math.max(vendor, byCoupon)), couponCode: coupon && byCoupon > 0 && byCoupon >= vendor ? coupon.code : null };
}

/** The discount over the lines by their price, in whole cents that add up to it exactly. */
function shareOut(discountCents: number, lineTotals: number[]): number[] {
  const total = lineTotals.reduce((a, b) => a + b, 0);
  if (!discountCents || !total) return lineTotals.map(() => 0);
  const exact = lineTotals.map((t) => (t * discountCents) / total);
  const parts = exact.map(Math.floor);
  const missing = discountCents - parts.reduce((a, b) => a + b, 0);
  const byRest = exact.map((e, i) => ({ i, rest: e % 1 })).sort((a, b) => b.rest - a.rest);
  for (const { i } of byRest.slice(0, missing)) parts[i] += 1;
  return parts;
}

export type OrderTotals = { subtotalCents: number; discountCents: number; couponCode: string | null; taxCents: number; feeCents: number; totalCents: number };

export const discountName = ({ couponCode }: Pick<OrderTotals, "couponCode">) => (couponCode ? `Coupon (${couponCode})` : "Vendor discount");

/** Each line is taxed on what's really paid for it; delivery isn't taxed or discounted. */
export function computeOrder(shop: Shop, cart: CartLine[], method: FulfillmentMethod, discounts: Discounts): OrderTotals & { lines: PricedLine[] } {
  const priced = cart.flatMap((line) => priceLine(shop, line) ?? []);
  const subtotalCents = priced.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const { discountCents, couponCode } = discountFor(subtotalCents, discounts);
  const shares = shareOut(discountCents, priced.map((l) => l.lineTotalCents));
  const lines = priced.map((l, i) => ({ ...l, taxCents: partOf(l.lineTotalCents - shares[i], l.taxRateBps) }));
  const taxCents = lines.reduce((sum, l) => sum + l.taxCents, 0);
  const feeCents = method === "delivery" ? deliveryFeeCents(lines.reduce((n, l) => n + l.qty, 0), shop.settings) : 0;
  return { lines, subtotalCents, discountCents, couponCode, taxCents, feeCents, totalCents: subtotalCents - discountCents + taxCents + feeCents };
}
