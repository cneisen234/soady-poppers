// Checkout: priced and checked against the shop in the database (never trusting the browser's money), saved, then charged,
// then told to the shop and the customer.

import "server-only";
import { after } from "next/server";
import { and, asc, eq, sql } from "drizzle-orm";
import { db, type Reader } from "@/lib/db";
import { orderItems, orders, payments, products, variations } from "@/lib/db/schema";
import { deliveryState, SECOND } from "@/lib/dates";
import { BAD_COUPON, deliveryNote, type OrderDetails, orderProblems, typed } from "@/lib/details";
import { discountsFor } from "@/lib/discounts";
import type { Build } from "@/lib/drinks";
import { DELIVERY_STATE, type FulfillmentMethod } from "@/lib/fulfillment";
import { formatCents } from "@/lib/money";
import { notifyNewOrder, notifyUnclearPayment, type OrderNotice } from "@/lib/notifications";
import { chargeWithSquare, notifyChange, type SquareCharge } from "@/lib/pilot-light";
import { allDrinks, type CartLine, computeOrder, normalizeCode, type PricedLine, priceLine, type Shop, shortOn } from "@/lib/pricing";
import type { Refused } from "@/lib/refuse";
import { getShop } from "@/lib/shop";
import { squareAccount } from "@/lib/square";

const START_OVER = "Refresh the page and place your order again.";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** What the browser sends. Nothing in it is taken as true. */
export type CheckoutInput = OrderDetails & {
  /** The order's id: the same until it has a clear answer, so a second press is the same order. */
  id: string;
  lines: CartLine[];
  method: FulfillmentMethod;
  /** The card, from Square's own form. */
  sourceId: string;
  couponCode: string;
  /** The total on the page when the button was pressed. Only compared, never charged. */
  totalCents: number;
};

/** Nothing was saved or charged. */
export class OrderRefused extends Error {
  constructor(
    message: string,
    readonly more: Pick<Refused, "problems" | "refresh" | "paused"> = {},
  ) {
    super(message);
  }
}

/** The money may have been taken. The same order sent again tells, and never charges twice. */
export class PaymentUnclear extends Error {
  constructor() {
    super("We couldn't tell if your payment went through. Press the button again: you won't be charged twice. If it did go through, you'll also get an email.");
  }
}

type Sent<T> = { [K in keyof T]?: unknown } | null | undefined;

const ids = (v: unknown) => [...new Set(Array.isArray(v) ? v.map(typed) : [])];

const readBuild = (b: Sent<Build>): Build | null =>
  b
    ? {
        sugarFree: b.sugarFree === true,
        baseId: typed(b.baseId),
        syrupIds: ids(b.syrupIds),
        toppingIds: ids(b.toppingIds),
        caffeine: b.caffeine === true,
        electrolytes: b.electrolytes === true,
        milkId: typed(b.milkId) || null,
      }
    : null;

function readInput(body: Sent<CheckoutInput>): CheckoutInput {
  const text = (name: keyof CheckoutInput) => typed(body?.[name]);
  if (!UUID.test(text("id"))) throw new OrderRefused(START_OVER, { refresh: true });
  const lines: Sent<CartLine>[] = Array.isArray(body?.lines) ? body.lines : [];
  return {
    id: text("id").toLowerCase(),
    lines: lines.map((l) => ({
      variationId: typed(l?.variationId),
      qty: Number(l?.qty),
      sugarFree: typeof l?.sugarFree === "boolean" ? l.sugarFree : null,
      build: readBuild(l?.build as Sent<Build>),
    })),
    method: body?.method === "delivery" ? "delivery" : "pickup",
    sourceId: text("sourceId"),
    couponCode: normalizeCode(text("couponCode")),
    totalCents: Number(body?.totalCents),
    name: text("name"),
    email: text("email").toLowerCase(),
    phone: text("phone"),
    note: text("note"),
    line1: text("line1"),
    line2: text("line2"),
    city: text("city"),
    zip: text("zip"),
  };
}

/** Everything the page checked, checked again with the shop as it is now. */
async function priceOrder(shop: Shop, input: CheckoutInput, from: Reader) {
  const { settings } = shop;
  const { lines, method, couponCode } = input;
  if (!settings.acceptingOrders) throw new OrderRefused(settings.pausedMessage, { paused: true });
  if (!lines.length) throw new OrderRefused("Your cart is empty.");
  const sold = lines.map((line) => priceLine(shop, line)).filter((line) => line !== null);
  if (sold.length < lines.length) throw new OrderRefused("Something in your cart just sold out, so nothing was charged.");
  const [short] = shortOn(shop, sold);
  if (short) throw new OrderRefused(short.left ? `We only have ${short.left} left of ${short.name}, so nothing was charged.` : `${short.name} just sold out, so nothing was charged.`);

  const problems = orderProblems(method, input);
  const delivery = deliveryState(new Date(), settings);
  if (method === "delivery" && !delivery.open) problems.method = `${deliveryNote(delivery.today)}. Choose Pickup to order now.`;
  const discounts = await discountsFor(input, from);
  if (couponCode && !discounts.coupon) problems.coupon = BAD_COUPON;
  if (Object.keys(problems).length) throw new OrderRefused("Please check the marked boxes.", { problems });

  const order = computeOrder(shop, lines, method, discounts);
  if (!(order.totalCents <= input.totalCents))
    throw new OrderRefused(`A price changed while you were ordering. Your total is now ${formatCents(order.totalCents)}, and nothing was charged. Press the button again to order at that price.`);
  if (order.totalCents <= 0) throw new OrderRefused("There's nothing to pay on this order. Please call the shop to place it.");
  return order;
}

/** How many of each drink a saved order takes. */
const takenBy = (orderId: string) =>
  sql`(select v.product_id, sum(i.qty)::int as qty from ${orderItems} i join ${variations} v on v.id = i.variation_id where i.order_id = ${orderId} group by 1) taken`;

/** Takes a saved order's drinks out of the stock, where the shop counts it, and only while there's enough: two can't both get the last one. */
async function holdStock(tx: Pick<typeof db, "execute">, orderId: string, shop: Shop, lines: PricedLine[]): Promise<void> {
  const { rows } = await tx.execute<{ id: string }>(sql`
    update ${products} set stock = ${products.stock} - taken.qty, updated_at = now()
    from ${takenBy(orderId)}
    where ${products.id} = taken.product_id and ${products.trackInventory} and ${products.stock} >= taken.qty
    returning ${products.id}`);
  const counted = allDrinks(shop).filter((p) => p.left !== null && lines.some((l) => l.productId === p.id));
  const gone = counted.find((p) => !rows.some((r) => r.id === p.id));
  if (gone) throw new OrderRefused(`${gone.name} just sold out, so nothing was charged.`);
}

/** Saved with its payment pending. Does nothing when this order is here already (pressed again). */
async function saveOrder(input: CheckoutInput): Promise<void> {
  const { id, method } = input;
  await db.transaction(async (tx) => {
    const [before] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.id, id)).limit(1);
    if (before) return;
    const shop = await getShop(tx);
    const { lines, ...totals } = await priceOrder(shop, input, tx);
    const [saved] = await tx
      .insert(orders)
      .values({
        id,
        // From its id, so an order that's tried again has the same number, and the same payment.
        shortId: id.slice(0, 8).toUpperCase(),
        method,
        customerName: input.name,
        customerEmail: input.email,
        customerPhone: input.phone || null,
        address: method === "delivery" ? { line1: input.line1, line2: input.line2, city: input.city, state: DELIVERY_STATE.code, zip: input.zip } : null,
        note: input.note || null,
        ...totals,
      })
      .onConflictDoNothing({ target: orders.id })
      .returning({ id: orders.id });
    if (!saved) return;
    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: id,
        variationId: l.variationId,
        productName: l.productName,
        variationName: l.variationName,
        customSummary: l.details,
        unitPriceCents: l.unitPriceCents,
        qty: l.qty,
        lineTotalCents: l.lineTotalCents,
        productDiscountId: l.sale?.id ?? null,
        productDiscountCents: (l.sale?.offCents ?? 0) * l.qty,
        taxable: l.taxRateBps > 0,
        taxRateBps: l.taxRateBps,
        taxCents: l.taxCents,
      })),
    );
    await holdStock(tx, id, shop, lines);
    await tx.insert(payments).values({ orderId: id, status: "pending", amountCents: totals.totalCents });
  });
}

/** The order as it's saved, for its emails and the page. */
async function savedOrder(id: string): Promise<OrderNotice & { paid: boolean }> {
  const [[order], [payment], lines] = await Promise.all([
    db
      .select({
        orderId: orders.shortId,
        method: orders.method,
        customerName: orders.customerName,
        customerEmail: orders.customerEmail,
        customerPhone: orders.customerPhone,
        address: orders.address,
        note: orders.note,
        subtotalCents: orders.subtotalCents,
        discountCents: orders.discountCents,
        couponCode: orders.couponCode,
        taxCents: orders.taxCents,
        feeCents: orders.feeCents,
        totalCents: orders.totalCents,
      })
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1),
    db.select({ status: payments.status }).from(payments).where(eq(payments.orderId, id)).limit(1),
    db
      .select({ productName: orderItems.productName, variationName: orderItems.variationName, details: orderItems.customSummary, qty: orderItems.qty, lineTotalCents: orderItems.lineTotalCents })
      .from(orderItems)
      .where(eq(orderItems.orderId, id))
      .orderBy(asc(orderItems.productName), asc(orderItems.id)),
  ]);
  if (!order || !payment) throw new Error(`Order ${id} is gone.`);
  return { ...order, method: order.method === "delivery" ? "delivery" : "pickup", customerEmail: order.customerEmail ?? "", lines, paid: payment.status === "completed" };
}

/** The emails, and Pilot Light, which only looks when it's nudged. The order is placed whatever comes of these. */
async function tellEveryone(id: string, order: OrderNotice): Promise<void> {
  const pinged = notifyChange({ type: "order.placed", ref: { table: "orders", id }, key: `order.placed:${id}` }).catch((err) =>
    console.error("[checkout] Pilot Light couldn't be updated about an order:", err),
  );
  await notifyNewOrder(order);
  await pinged;
}

/** The order didn't happen: what it held goes back on the shelf with it. */
async function undoOrder(id: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`
      update ${products} set stock = ${products.stock} + taken.qty, updated_at = now()
      from ${takenBy(id)}
      where ${products.id} = taken.product_id and ${products.trackInventory}`);
    await tx.delete(orders).where(eq(orders.id, id));
  });
}

async function pay(id: string, sourceId: string, order: OrderNotice): Promise<SquareCharge> {
  const charge = await chargeWithSquare(squareAccount(), { id, sourceId, amountCents: order.totalCents, note: `Soady Poppers online order ${order.orderId} (${order.method})` });
  if (charge.outcome === "refused") await undoOrder(id);
  if (charge.outcome === "paid") {
    const [first] = await db
      .update(payments)
      .set({ status: "completed", squarePaymentId: charge.paymentId, updatedAt: new Date() })
      .where(and(eq(payments.orderId, id), eq(payments.status, "pending")))
      .returning({ id: payments.id });
    if (first) await tellEveryone(id, order);
  }
  return charge;
}

/** Trouble writing it down after the money moved is no "no" either. */
const payOrUnknown = (...of: Parameters<typeof pay>): Promise<SquareCharge> =>
  pay(...of).catch((err) => {
    console.error("[checkout] A payment's outcome couldn't be saved:", err);
    return { outcome: "unknown" };
  });

/** When an unclear payment is asked about again, once the page has its answer. */
const ASK_AGAIN_AFTER = [5 * SECOND, 30 * SECOND];

/** Nobody may press again, so it's asked here too; still unknown, the shop looks in Square. */
async function askAgain(id: string, sourceId: string, order: OrderNotice): Promise<void> {
  for (const wait of ASK_AGAIN_AFTER) {
    await new Promise((resolve) => setTimeout(resolve, wait));
    if ((await payOrUnknown(id, sourceId, order)).outcome !== "unknown") return;
  }
  await notifyUnclearPayment(order);
}

export type PlacedOrder = Pick<OrderNotice, "orderId" | "method" | "totalCents" | "customerName">;

/** One checkout is one order and one payment, however often it's sent: its id says which. */
export async function placeOrder(body: Sent<CheckoutInput>): Promise<PlacedOrder> {
  const input = readInput(body);
  const { id, sourceId } = input;
  if (!sourceId) throw new OrderRefused("Please enter your card again.");
  await saveOrder(input);
  const order = await savedOrder(id);
  if (order.customerEmail !== input.email) throw new OrderRefused(START_OVER, { refresh: true });
  if (!order.paid) {
    const charge = await payOrUnknown(id, sourceId, order);
    if (charge.outcome === "refused")
      throw new OrderRefused(charge.declined ? "Your card was declined, and nothing was charged. Check its details or use another card." : "The payment didn't go through, and nothing was charged. Please try again in a few minutes.");
    if (charge.outcome === "unknown") {
      after(() => askAgain(id, sourceId, order));
      throw new PaymentUnclear();
    }
  }
  const { orderId, method, totalCents, customerName } = order;
  return { orderId, method, totalCents, customerName };
}
