// The shop's emails, through SendGrid. None of them throw: the order is placed by then and its card charged, so trouble
// with an email must not make it look failed.

import "server-only";
import { COLORS } from "@/lib/colors";
import { SECOND } from "@/lib/dates";
import { FULFILLMENT_LABELS, type FulfillmentMethod } from "@/lib/fulfillment";
import { formatCents } from "@/lib/money";
import { siteEmailHeaders, type SiteEmailKind } from "@/lib/pilot-light";
import { discountName, type OrderTotals } from "@/lib/pricing";
import { shop } from "@/lib/soady-poppers";

export type OrderNotice = OrderTotals & {
  /** The number people see. */
  orderId: string;
  method: FulfillmentMethod;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  /** Where it's delivered; null when it's picked up. */
  address: { line1: string; line2?: string; city: string; state: string; zip: string } | null;
  note: string | null;
  lines: { productName: string; variationName: string; details: string | null; qty: number; lineTotalCents: number }[];
};

/** What people type goes into an email as words, never as HTML. */
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A piece of an email, written for the text version and for the HTML one. */
type Part = { text: string; html: string };

const LOOKS = {
  lead: `<p style="margin:0 0 4px;color:${COLORS.charcoal};font-size:16px;">`,
  body: `<p style="margin:0 0 14px;color:${COLORS.charcoal};font-size:15px;">`,
  quiet: `<p style="margin:0 0 16px;color:${COLORS.ash};font-size:14px;">`,
  last: `<p style="margin:20px 0 0;color:${COLORS.ash};font-size:13px;">`,
};
const say = (look: keyof typeof LOOKS, words: string): Part => ({ text: words, html: `${LOOKS[look]}${safe(words)}</p>` });

const number = (n: { orderId: string }, method?: FulfillmentMethod): Part => {
  const after = method ? ` · ${FULFILLMENT_LABELS[method]}` : "";
  return { text: `Order #${n.orderId}${after}`, html: `${LOOKS.quiet}Order <strong>#${n.orderId}</strong>${after}</p>` };
};

function facts(rows: [label: string, value: string | null][]): Part {
  const given = rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return {
    text: given.join("\n"),
    html: `<div style="margin:0 0 16px;">${given.map((row) => `<p style="margin:2px 0;color:${COLORS.charcoal};font-size:14px;">${safe(row).replace(/\n/g, "<br>")}</p>`).join("")}</div>`,
  };
}

/** What was ordered and what it came to. */
function receipt(n: OrderNotice): Part {
  const sums: { label: string; amount: string; color: string }[] = [{ label: "Subtotal", amount: formatCents(n.subtotalCents), color: COLORS.ash }];
  if (n.discountCents > 0) sums.push({ label: discountName(n), amount: `-${formatCents(n.discountCents)}`, color: COLORS.leafInk });
  if (n.feeCents > 0) sums.push({ label: FULFILLMENT_LABELS.delivery, amount: formatCents(n.feeCents), color: COLORS.ash });
  sums.push({ label: "Tax", amount: formatCents(n.taxCents), color: COLORS.ash });
  const total = formatCents(n.totalCents);
  const row = (left: string, right: string, style: string) => `<tr><td style="${style}">${left}</td><td style="${style}text-align:right;vertical-align:top;">${right}</td></tr>`;
  const items = n.lines.map((l) => ({ ...l, name: `${l.productName} (${l.variationName})`, amount: formatCents(l.lineTotalCents) }));
  return {
    text: [
      ...items.map((l) => `  ${l.qty}× ${l.name} — ${l.amount}${l.details ? `\n      ${l.details}` : ""}`),
      "",
      ...sums.map((s) => `${s.label}: ${s.amount}`),
      `Total: ${total}`,
    ].join("\n"),
    html: `<table style="width:100%;border-collapse:collapse;font-size:14px;">${items
      .map((l) => row(`${l.qty}&times; ${safe(l.name)}${l.details ? `<br><span style="color:${COLORS.ash};font-size:12px;">${safe(l.details)}</span>` : ""}`, l.amount, `padding:6px 0;color:${COLORS.charcoal};`))
      .join("")}<tr><td colspan="2" style="border-top:1px solid ${COLORS.border};padding-top:8px;"></td></tr>${sums
      .map((s) => row(safe(s.label), s.amount, `padding:2px 0;color:${s.color};`))
      .join("")}${row("Total", total, `padding:8px 0 0;color:${COLORS.magenta};font-weight:bold;font-size:16px;`)}</table>`,
  };
}

const frame = (label: string, inside: string) => `<div style="background:${COLORS.cream};padding:24px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:520px;margin:0 auto;background:${COLORS.paper};border:2px solid ${COLORS.charcoal};border-radius:16px;overflow:hidden;">
      <div style="background:${COLORS.tealDeep};padding:20px 24px;">
        <h1 style="margin:0;color:${COLORS.bone};font-size:22px;">${shop.name}</h1>
        <p style="margin:4px 0 0;color:${COLORS.lemon};font-size:12px;letter-spacing:2px;text-transform:uppercase;">${safe(label)}</p>
      </div>
      <div style="padding:24px;">${inside}</div>
    </div>
  </div>`;

/** `kind`: Pilot Light sorts the shop's mail by it. `label`: the line under the shop's name. */
type Email = { kind: SiteEmailKind; to: string | undefined; subject: string; label: string; parts: Part[]; replyTo: string | undefined };

/** Says whether SendGrid took it. */
async function sendEmail({ kind, to, subject, label, parts, replyTo }: Email): Promise<boolean> {
  const apiKey = process.env.SENDGRID_API_KEY;
  const from = process.env.ORDER_FROM_EMAIL;
  if (!apiKey || !from || !to) {
    console.error(`[email] A "${kind}" email wasn't sent: an address or SendGrid's key isn't set up here.`);
    return false;
  }
  try {
    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from, name: shop.name },
        ...(replyTo ? { reply_to: { email: replyTo } } : {}),
        subject,
        headers: siteEmailHeaders(kind),
        content: [
          { type: "text/plain", value: parts.map((p) => p.text).join("\n\n") },
          { type: "text/html", value: frame(label, parts.map((p) => p.html).join("")) },
        ],
      }),
      signal: AbortSignal.timeout(15 * SECOND),
    });
    if (!res.ok) console.error(`[email] SendGrid refused a "${kind}" email: ${res.status}`);
    return res.ok;
  } catch (err) {
    console.error(`[email] A "${kind}" email couldn't be sent:`, err);
    return false;
  }
}

const customer = (n: OrderNotice): [string, string | null][] => [
  ["Customer", n.customerName],
  ["Phone", n.customerPhone],
  ["Email", n.customerEmail],
];

const deliverTo = ({ address: a }: OrderNotice) => a && `${a.line1}${a.line2 ? `, ${a.line2}` : ""}, ${a.city}, ${a.state} ${a.zip}`;

/** To the shop, and to the customer. */
export async function notifyNewOrder(n: OrderNotice): Promise<void> {
  const how = FULFILLMENT_LABELS[n.method];
  await Promise.all([
    sendEmail({
      kind: "order_alert",
      to: process.env.ORDER_ALERT_EMAIL,
      subject: `🥤 New order #${n.orderId} — ${how} — ${n.customerName}`,
      label: `New ${how} order`,
      parts: [number(n), facts([...customer(n), ["Deliver to", deliverTo(n)], ["Note", n.note]]), receipt(n)],
      replyTo: n.customerEmail,
    }),
    sendEmail({
      kind: "order_confirmation",
      to: n.customerEmail,
      subject: `Your ${shop.name} order is confirmed 🥤 (#${n.orderId})`,
      label: "Order Confirmed",
      parts: [say("lead", `Thanks, ${n.customerName}! 🥤`), number(n, n.method), receipt(n), say("last", "We'll have your order ready and reach out shortly. Thanks for supporting a local shop!")],
      replyTo: process.env.CUSTOMER_REPLY_TO_EMAIL,
    }),
  ]);
}

/** Square never said whether an order's card was charged: only the shop can look. */
export async function notifyUnclearPayment(n: OrderNotice): Promise<void> {
  await sendEmail({
    kind: "order_alert",
    to: process.env.ORDER_ALERT_EMAIL,
    subject: `Check the payment for order #${n.orderId}`,
    label: "Check this payment",
    parts: [
      number(n, n.method),
      say("body", `Square didn't confirm the card payment of ${formatCents(n.totalCents)}.`),
      say("body", "Look for it in Square before you make this order. If the payment is there, the order is paid. If it isn't, nothing was charged."),
      facts(customer(n)),
      receipt(n),
    ],
    replyTo: n.customerEmail,
  });
}

const UPDATES = {
  ready: { subject: "is ready for pickup", label: "Ready for Pickup", line: "Your order is ready — come grab it at the counter!" },
  out_for_delivery: { subject: "is out for delivery", label: "Out for Delivery", line: "Your order is on its way to you!" },
};
export type OrderUpdate = keyof typeof UPDATES;
export const isOrderUpdate = (status: string): status is OrderUpdate => Object.hasOwn(UPDATES, status);

/** To the customer, when their order is ready or on its way. Says whether it went out. */
export async function notifyOrderStatus(o: Pick<OrderNotice, "orderId" | "customerName" | "customerEmail"> & { status: OrderUpdate }): Promise<boolean> {
  const { subject, label, line } = UPDATES[o.status];
  return sendEmail({
    kind: "order_update",
    to: o.customerEmail,
    subject: `Your ${shop.name} order ${subject} 🥤 (#${o.orderId})`,
    label,
    parts: [say("lead", `Hi ${o.customerName}! 🥤`), say("body", line), number(o)],
    replyTo: process.env.CUSTOMER_REPLY_TO_EMAIL,
  });
}
