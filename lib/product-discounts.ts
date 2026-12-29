// Sales the owner schedules in Pilot Light. Its demo/schema/ecommerce-product-discounts.sql says how every shop applies
// them: a sale is on for a size, a drink or a category; the one that takes the most off counts, and of two that take off
// the same, the most specific; it comes off the size's own price, never off add-ons.

import "server-only";
import { and, eq, gt, isNull, lte, or } from "drizzle-orm";
import type { Reader } from "@/lib/db";
import { productDiscounts, productDiscountTargets } from "@/lib/db/schema";
import { partOf, type Variation } from "@/lib/pricing";

/** One sale on one thing it's for. */
type Sale = {
  id: string;
  name: string;
  kind: "fixed" | "percent";
  amountOffCents: number | null;
  discountBps: number | null;
  categoryId: string | null;
  productId: string | null;
  variationId: string | null;
};

export async function salesNow(from: Reader): Promise<Sale[]> {
  const now = new Date();
  return from
    .select({
      id: productDiscounts.id,
      name: productDiscounts.name,
      kind: productDiscounts.kind,
      amountOffCents: productDiscounts.amountOffCents,
      discountBps: productDiscounts.discountBps,
      categoryId: productDiscountTargets.categoryId,
      productId: productDiscountTargets.productId,
      variationId: productDiscountTargets.variationId,
    })
    .from(productDiscounts)
    .innerJoin(productDiscountTargets, eq(productDiscountTargets.discountId, productDiscounts.id))
    .where(and(eq(productDiscounts.active, true), lte(productDiscounts.startsAt, now), or(isNull(productDiscounts.endsAt), gt(productDiscounts.endsAt, now))))
    .orderBy(productDiscounts.startsAt, productDiscounts.id);
}

export function bestSale(sales: Sale[], size: { variationId: string; productId: string; categoryId: string | null; priceCents: number }): Variation["sale"] {
  const { priceCents } = size;
  const howSpecific = (s: Sale) => (s.variationId === size.variationId ? 3 : s.productId === size.productId ? 2 : s.categoryId && s.categoryId === size.categoryId ? 1 : 0);
  const [best] = sales
    .map((s) => ({ ...s, specific: howSpecific(s), offCents: Math.min(priceCents, s.kind === "fixed" ? (s.amountOffCents ?? 0) : partOf(priceCents, s.discountBps ?? 0)) }))
    .filter((s) => s.specific > 0 && s.offCents > 0)
    .sort((a, b) => b.offCents - a.offCents || b.specific - a.specific);
  return best ? { id: best.id, name: best.name, offCents: best.offCents } : null;
}
