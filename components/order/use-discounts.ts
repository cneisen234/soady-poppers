import { useEffect, useState } from "react";
import { SECOND } from "@/lib/dates";
import type { Discounts } from "@/lib/pricing";

const TYPING_STOPPED = 0.35 * SECOND;

/** What an email and a coupon code take off, once the typing stops; undefined until it's known. */
export function useDiscounts(email: string, couponCode: string): Discounts | undefined {
  const [known, setKnown] = useState<{ asked: string; discounts: Discounts }>();
  const asked = JSON.stringify({ email, couponCode });
  useEffect(() => {
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/order/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: asked, signal: stop.signal });
        if (res.ok) setKnown({ asked, discounts: await res.json() });
      } catch (err) {
        // The checkout looks them up again, so an order never goes through without its discount.
        if (!stop.signal.aborted) console.error("[discounts] They couldn't be looked up:", err);
      }
    }, TYPING_STOPPED);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [asked]);
  return known?.asked === asked ? known.discounts : undefined;
}
