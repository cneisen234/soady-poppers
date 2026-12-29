// What a customer types at checkout, and what's wrong with it, by box: the same rules at the box and on the server.

import { DELIVERY_TOWNS, DELIVERY_ZIPS, type FulfillmentMethod } from "@/lib/fulfillment";

export type Problems = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOST = { name: 100, email: 254, phone: 40, line1: 200, line2: 100, note: 1000 } as const;

/** A value from a browser as clean text: "" when it isn't text at all. */
export const typed = (v: unknown): string => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : "");

export const isEmail = (v: string) => EMAIL.test(typed(v));

export const BAD_COUPON = "That code isn’t valid. Remove it to place your order.";

export type OrderDetails = { name: string; email: string; phone: string; note: string; line1: string; line2: string; city: string; zip: string };

export function orderProblems(method: FulfillmentMethod, d: OrderDetails): Problems {
  const problems: Problems = {};
  if (!typed(d.name)) problems.name = "Please enter your name.";
  if (!isEmail(d.email)) problems.email = "Please enter a valid email so we can send order updates.";
  if (method === "delivery") {
    if (!typed(d.phone)) problems.phone = "Please enter your phone number, so the driver can reach you.";
    if (!typed(d.line1)) problems.line1 = "Please enter your street address.";
    if (!DELIVERY_TOWNS.includes(d.city)) problems.city = "Please choose your city.";
    if (!DELIVERY_ZIPS.includes(d.zip)) problems.zip = "Please choose your ZIP.";
  }
  for (const [box, most] of Object.entries(MOST) as [keyof typeof MOST, number][]) {
    const over = typed(d[box]).length - most;
    const isAsked = method === "delivery" || (box !== "line1" && box !== "line2");
    if (isAsked && over > 0) problems[box] = `Please shorten this by ${over} ${over === 1 ? "character" : "characters"}.`;
  }
  return problems;
}

/** Why "Local delivery" is gray. `today`: its hours, if it has any today. */
export const deliveryNote = (today: string | null) => (today ? `Local delivery is only available ${today} while we’re open` : "Local delivery isn’t available today");
