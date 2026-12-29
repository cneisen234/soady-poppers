// The two discounts on a whole order: a coupon the customer types, and a vendor's own, which goes by their email.

import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, type Reader } from "@/lib/db";
import { coupons, vendorDiscounts } from "@/lib/db/schema";
import { type Coupon, type Discounts, normalizeCode } from "@/lib/pricing";

async function couponFor(typedCode: string, from: Reader): Promise<Coupon | null> {
  const code = normalizeCode(typedCode);
  if (!code) return null;
  const [found] = await from
    .select({ code: coupons.code, kind: coupons.kind, bps: coupons.discountBps, amountCents: sql<number>`coalesce(${coupons.amountOffCents}, 0)` })
    .from(coupons)
    // Pilot Light saves a code the way it was typed there.
    .where(and(eq(sql`upper(trim(${coupons.code}))`, code), eq(coupons.active, true)))
    .limit(1);
  return found ?? null;
}

async function vendorBpsFor(typedEmail: string, from: Reader): Promise<number> {
  const email = typedEmail.trim().toLowerCase();
  if (!email) return 0;
  const [found] = await from
    .select({ bps: vendorDiscounts.discountBps })
    .from(vendorDiscounts)
    .where(eq(sql`lower(trim(${vendorDiscounts.email}))`, email))
    .limit(1);
  return found?.bps ?? 0;
}

export async function discountsFor({ email, couponCode }: { email: string; couponCode: string }, from: Reader = db): Promise<Discounts> {
  const [vendorBps, coupon] = await Promise.all([vendorBpsFor(email, from), couponFor(couponCode, from)]);
  return { vendorBps, coupon };
}
