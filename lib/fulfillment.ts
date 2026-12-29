// How an order reaches the customer, the same for the page and for the checkout.

export const FULFILLMENT_METHODS = ["pickup", "delivery"] as const;
export type FulfillmentMethod = (typeof FULFILLMENT_METHODS)[number];

export const FULFILLMENT_LABELS: Record<FulfillmentMethod, string> = { pickup: "Pickup", delivery: "Local delivery" };

export const DELIVERY_TOWNS = ["Fairview", "Mio"];
export const DELIVERY_ZIPS = ["48647", "48621"];
export const DELIVERY_STATE = { code: "MI", name: "Michigan" };

export type DeliveryFees = { deliveryPerItemCents: number; deliveryFlatCents: number; deliveryFlatMinItems: number; deliveryFreeMinItems: number };

/** So much a drink, then one price for a few, then free for many. */
export function deliveryFeeCents(count: number, fees: DeliveryFees): number {
  if (count >= fees.deliveryFreeMinItems) return 0;
  return count >= fees.deliveryFlatMinItems ? fees.deliveryFlatCents : count * fees.deliveryPerItemCents;
}
