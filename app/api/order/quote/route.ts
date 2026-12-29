// The discounts an email or a coupon code gives. The money itself is worked out by computeOrder, here and at checkout.

import { typed } from "@/lib/details";
import { discountsFor } from "@/lib/discounts";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return Response.json(await discountsFor({ email: typed(body?.email), couponCode: typed(body?.couponCode) }));
}
