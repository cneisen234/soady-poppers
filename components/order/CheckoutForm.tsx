"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CheckoutInput, PlacedOrder } from "@/lib/checkout";
import { deliveryState } from "@/lib/dates";
import { BAD_COUPON, deliveryNote, isEmail, type OrderDetails, orderProblems, type Problems, typed } from "@/lib/details";
import { DELIVERY_STATE, DELIVERY_TOWNS, DELIVERY_ZIPS, FULFILLMENT_LABELS, FULFILLMENT_METHODS, type FulfillmentMethod } from "@/lib/fulfillment";
import { formatCents } from "@/lib/money";
import { computeOrder, discountName, NO_DISCOUNTS, normalizeCode } from "@/lib/pricing";
import { sendForm } from "@/lib/send";
import { Button } from "../Button";
import { Board, Note } from "../Board";
import { Choices } from "../Choices";
import { ChoiceBox, FixedBox, Form, FormFoot, LongBox, Problem, RefreshButton, TextBox, useForm } from "../form";
import Message from "../Message";
import Title from "../Title";
import { useKept } from "../use-kept";
import { useNow } from "../use-now";
import { Notice } from "../Window";
import { lineKey, useCart } from "./CartProvider";
import SoldOut from "./SoldOut";
import { useDiscounts } from "./use-discounts";
import { type SquareConfig, useSquareCard } from "./use-square-card";

type Typed = OrderDetails & { method: FulfillmentMethod; coupon: string };
const START: Typed = { name: "", email: "", phone: "", note: "", line1: "", line2: "", city: "", zip: "", method: "pickup", coupon: "" };
const NOTHING_SENT = { order: null as CheckoutInput | null };

export default function CheckoutForm({ square }: { square: SquareConfig }) {
  const { shop, enriched, count, hydrated, clear } = useCart();
  const { settings } = shop;
  const router = useRouter();
  const now = useNow();

  const [details, change] = useKept("soady-order", START);
  // An order that got no clear answer may have been charged: it's sent again just as it was, never as a new one.
  const [{ order: unanswered }, setUnanswered] = useKept("soady-order-sent", NOTHING_SENT);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [pausedMessage, setPausedMessage] = useState<string>();

  const delivery = now && deliveryState(now, settings);
  const isClosed = delivery?.open === false;
  // Delivery picked earlier goes back to pickup once it closes.
  const method = isClosed ? "pickup" : details.method;
  const isDelivery = method === "delivery";
  const couponCode = normalizeCode(details.coupon);
  const discounts = useDiscounts(isEmail(details.email) ? typed(details.email) : "", couponCode);
  const isBadCoupon = Boolean(couponCode && discounts && !discounts.coupon);
  const card = useSquareCard(square, hydrated && !placed && count > 0);
  const totals = computeOrder(shop, enriched, method, discounts ?? NO_DISCOUNTS);

  const problems: Problems = unanswered
    ? {}
    : {
        ...orderProblems(method, details),
        ...(isBadCoupon ? { coupon: BAD_COUPON } : {}),
      };

  const form = useForm(problems, async () => {
    let order = unanswered;
    if (!order) {
      if (card.loadError) return { ok: false, message: card.loadError, refresh: true };
      const typedCard = await card.tokenize();
      if ("error" in typedCard) return { ok: false, message: typedCard.error };
      const lines = enriched.map(({ variationId, qty, sugarFree, build }) => ({ variationId, qty, sugarFree, build }));
      order = { ...details, method, id: crypto.randomUUID(), lines, couponCode, totalCents: totals.totalCents, sourceId: typedCard.token };
      setUnanswered({ order });
    }
    const answer = await sendForm<PlacedOrder>("/api/order/checkout", "checkout", order);
    if (!answer.ok) {
      if (answer.unclear) return { ...answer, message: `${answer.message} Your order can’t be placed or charged twice.` };
      setUnanswered(NOTHING_SENT);
      if (answer.paused) {
        setPausedMessage(answer.message);
        return;
      }
      // What's sold out, or its price, may have changed since the page loaded.
      router.refresh();
      return answer;
    }
    setUnanswered(NOTHING_SENT);
    setPlaced(answer);
    change({ note: "", coupon: "" });
    clear();
  });

  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!placed) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    doneRef.current?.focus();
  }, [placed]);

  if (!hydrated)
    return (
      <Message title="Checkout">
        <p className="mt-3 text-ash">Loading your cart…</p>
      </Message>
    );

  if (placed)
    return (
      <Message
        titleRef={doneRef}
        title={`Thanks, ${placed.customerName}! 🎉`}
        above={<p className="eyebrow mb-3">Order confirmed</p>}
      >
        <p className="mt-3 text-ash">Your order is in. {placed.method === "delivery" ? "We’ll get it ready and out for local delivery, and send a confirmation shortly." : "We’ll have it ready for pickup and send a confirmation shortly."}</p>
        <div className="mt-6 mb-8 inline-block rounded-(--radius-field) border border-border bg-paper px-6 py-4">
          <p className="text-sm text-stone">
            {FULFILLMENT_LABELS[placed.method]} · Order #{placed.orderId}
          </p>
          <p className="mt-1 font-display text-2xl">{formatCents(placed.totalCents)}</p>
        </div>
        <p>
          <Button href="/order">Order more</Button>
        </p>
      </Message>
    );

  if (count === 0 && !unanswered)
    return (
      <>
        <Message title="Your cart is empty">
          <p className="mt-3 mb-6 text-ash">Add a drink and come back to check out.</p>
          <Button href="/order">Browse drinks</Button>
        </Message>
        <SoldOut />
      </>
    );

  const deliveryHours = (
    <Note>
      <span aria-hidden="true">🚚</span>{" "}
      {delivery?.today ? (
        <>
          Local delivery is available <strong>{delivery.today}</strong> while we’re open.
        </>
      ) : (
        "Local delivery isn’t available today."
      )}
    </Note>
  );

  return (
    <div className="wall wall-pink">
      <div className="container mx-auto max-w-6xl px-4 pt-10 pb-36">
      <SoldOut />
      {pausedMessage && (
        <Notice
          title="Ordering is paused"
          onClose={() => {
            clear();
            router.push("/order");
          }}
        >
          {pausedMessage}
        </Notice>
      )}
      <Form form={form} className="grid gap-8 lg:grid-cols-2">
        <fieldset disabled={Boolean(unanswered)} className="board min-w-0 p-6 md:p-8">
          <div className="mb-6">
            <Title as="h1" look="section">
              Checkout
            </Title>
          </div>
          <div className="mb-6">
            <Choices label="Pickup or delivery" chosen={method} onChoose={(method) => change({ method })} options={FULFILLMENT_METHODS.map((m) => ({ value: m, label: FULFILLMENT_LABELS[m], unavailable: m === "delivery" && isClosed ? deliveryNote(delivery.today) : undefined }))} />
          </div>
          <Problem of="method" />
          {isClosed && <div className="mb-6">{deliveryHours}</div>}

          <Title as="h2" look="part">
            {isDelivery ? "Delivery details" : "Pickup details"}
          </Title>
          <div className="mt-3 space-y-3">
            {isDelivery && delivery && deliveryHours}
            <TextBox label="Full name" name="name" required autoComplete="name" value={details.name} onChange={(name) => change({ name })} />
            <TextBox label="Email (for receipt & order updates)" name="email" kind="email" required value={details.email} onChange={(email) => change({ email })} />
            <TextBox label="Phone" name="phone" kind="phone" required={isDelivery} value={details.phone} onChange={(phone) => change({ phone })} />
            {isDelivery && (
              <>
                <TextBox label="Street address" name="line1" required autoComplete="address-line1" value={details.line1} onChange={(line1) => change({ line1 })} />
                <TextBox label="Apt / unit" name="line2" optional autoComplete="address-line2" value={details.line2} onChange={(line2) => change({ line2 })} />
                <ChoiceBox label="City" name="city" required none="City *" autoComplete="address-level2" options={DELIVERY_TOWNS} value={details.city} onChange={(city) => change({ city })} />
                <div className="flex gap-3">
                  <div className="flex-1">
                    <FixedBox label={`State (${DELIVERY_STATE.name} only)`} value={DELIVERY_STATE.name} />
                  </div>
                  <div className="w-36">
                    <ChoiceBox label="ZIP" name="zip" required none="ZIP *" autoComplete="postal-code" options={DELIVERY_ZIPS} value={details.zip} onChange={(zip) => change({ zip })} />
                  </div>
                </div>
              </>
            )}
            <LongBox label="Order notes" name="note" optional rows={2} value={details.note} onChange={(note) => change({ note })} />
          </div>

          <div className="mt-7" hidden={Boolean(unanswered && !form.sending)}>
            <Title as="h2" look="part">
              Payment
            </Title>
            <div id="square-card" className="card-field mt-3" />
            <div role="status">{card.loadError ? <p className="problem mt-2">{card.loadError}</p> : !card.ready && <p className="mt-2 text-sm text-stone">Loading secure payment form…</p>}</div>
            {card.loadError && <RefreshButton />}
          </div>
        </fieldset>

        <Board className="h-fit min-w-0 p-6 md:p-8">
          <Title as="h2" look="part">
            Order summary
          </Title>
          <ul className="my-4 space-y-2.5 text-sm">
            {enriched.map((item) => (
              <li key={lineKey(item)} className="flex justify-between gap-3">
                <span>
                  {item.qty} × {item.productName} <span className="text-stone">({item.size})</span>
                  {item.built && <span className="block text-xs text-stone">{item.built}</span>}
                </span>
                <span className="font-semibold whitespace-nowrap">{formatCents(item.lineTotalCents)}</span>
              </li>
            ))}
          </ul>
          <fieldset disabled={Boolean(unanswered)} className="min-w-0 border-t border-border pt-4">
            <TextBox
              label="Have a coupon code?"
              name="coupon"
              kind="code"
              placeholder="Enter code"
              value={details.coupon}
              onChange={(code) => change({ coupon: code.toUpperCase() })}
              good={couponCode && totals.couponCode ? `Code ${totals.couponCode} applied 🎉` : undefined}
              bad={isBadCoupon ? "That code isn’t valid." : undefined}
            />
          </fieldset>
          <dl className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
            <Row label="Subtotal" value={formatCents(totals.subtotalCents)} />
            {totals.discountCents > 0 && <Row label={discountName(totals)} value={`-${formatCents(totals.discountCents)}`} />}
            {isDelivery && <Row label={FULFILLMENT_LABELS.delivery} value={formatCents(totals.feeCents)} />}
            <Row label="Tax" value={formatCents(totals.taxCents)} />
          </dl>
          <p className="mt-2 flex justify-between border-t border-border pt-2 font-display text-lg">
            Total <span className="text-magenta-deep">{formatCents(totals.totalCents)}</span>
          </p>
          <FormFoot
            form={form}
            ready={card.ready || Boolean(unanswered)}
            sending="Placing order…"
            note={unanswered && !form.sending ? "Your order was sent, but no answer came back. Press the button to see if it went through." : `${isDelivery ? "Local delivery" : "Pickup at the shop"} · secure payment by Square`}
          >
            {unanswered && !form.sending ? "Check my order" : `Pay ${formatCents(totals.totalCents)}`}
          </FormFoot>
        </Board>
      </Form>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ash">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
