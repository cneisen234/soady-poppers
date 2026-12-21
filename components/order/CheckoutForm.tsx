"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RecaptchaNote } from "@/components/RecaptchaNote";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { useDialog } from "../use-dialog";
import { formatCents } from "@/lib/money";
import { availableMethods, type FulfillmentMethod } from "@/lib/fulfillment";
import { deliveryOpenNow, deliveryWindowToday, type WeekHours } from "@/lib/status";

// Square Web Payments SDK — loaded from their CDN, tokenizes the card inside a
// Square-hosted iframe so raw card data never touches our server.
type TokenizeResult = { status: string; token?: string; errors?: { message: string }[] };
type SquareCard = {
  attach: (selector: string) => Promise<void>;
  tokenize: () => Promise<TokenizeResult>;
};
type SquarePayments = { card: (options?: { style?: Record<string, Record<string, string>> }) => Promise<SquareCard> };

/** Square draws the card field in its own frame: blend its outline into ours (the
 * site's field border wraps it), in the site's colors, so it isn't a box in a box. */
function cardStyle(): Record<string, Record<string, string>> {
  const css = getComputedStyle(document.documentElement);
  const paper = css.getPropertyValue("--paper").trim() || "#ffffff";
  const ink = css.getPropertyValue("--foreground").trim() || "#000000";
  return {
    ".input-container": { borderColor: paper, borderRadius: "10px" },
    ".input-container.is-focus": { borderColor: paper },
    input: { backgroundColor: paper, color: ink },
  };
}
type SquareSdk = { payments: (appId: string, locationId: string) => SquarePayments };
declare global {
  interface Window {
    Square?: SquareSdk;
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

const SDK_URL = {
  sandbox: "https://sandbox.web.squarecdn.com/v1/square.js",
  production: "https://web.squarecdn.com/v1/square.js",
};

// reCAPTCHA v3 — the script is loaded site-wide in the root layout; here we just
// request a token for the "checkout" action. Resolves undefined if unavailable
// (the server treats a missing token as a failed check when reCAPTCHA is on).
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";
function getRecaptchaToken(): Promise<string | undefined> {
  return new Promise((resolve) => {
    const g = window.grecaptcha;
    if (!g || !RECAPTCHA_SITE_KEY) return resolve(undefined);
    g.ready(() =>
      g
        .execute(RECAPTCHA_SITE_KEY, { action: "checkout" })
        .then(resolve)
        .catch(() => resolve(undefined)),
    );
  });
}

// Visible, programmatically-associated field label (matches the coupon field).
function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-sm mb-1.5"
      style={{ color: "var(--ash)", fontFamily: "var(--font-fredoka)" }}
    >
      {typeof children === "string" && children.endsWith(" *") ? (
        <>
          {children.slice(0, -2)} <span aria-hidden="true">*</span>
        </>
      ) : (
        children
      )}
    </label>
  );
}

// An error shown under its field, tied to it with aria-describedby.
function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={`${id}-err`} className="mt-1.5 text-sm font-semibold" style={{ color: "var(--magenta-ink)" }}>
      {msg}
    </p>
  );
}

const METHOD_LABEL: Record<FulfillmentMethod, string> = {
  pickup: "Pickup",
  delivery: "Local delivery",
  shipping: "Shipping",
};

// All 50 states — value is the 2-letter code Square expects, label is the name.
const US_STATES: { code: string; name: string }[] = [
  { code: "AL", name: "Alabama" }, { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" }, { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" }, { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" }, { code: "DE", name: "Delaware" },
  { code: "FL", name: "Florida" }, { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" }, { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" }, { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" }, { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" }, { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" }, { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" }, { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" }, { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" }, { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" }, { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" }, { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" }, { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" }, { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" }, { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" }, { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" }, { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" }, { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" }, { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" }, { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" }, { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" }, { code: "WY", name: "Wyoming" },
];

// Magenta chevron overlaid on the right of a native <select>.
function SelectChevron() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
    >
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        stroke="var(--magenta)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// A muted padlock overlaid where the chevron would be, to signal a locked
// (disabled) select — matches the disabledFieldStyle treatment.
function LockGlyph() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
    >
      <rect
        x="2.5"
        y="6"
        width="9"
        height="6.5"
        rx="1.3"
        stroke="var(--stone)"
        strokeWidth="1.4"
      />
      <path
        d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6"
        stroke="var(--stone)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Totals = {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  feeCents: number;
  totalCents: number;
  // Coupon echo from the quote: the applied code (null if none/vendor rate), and
  // whether an entered code was recognized (null when none was entered).
  appliedCouponCode?: string | null;
  couponValid?: boolean | null;
};

// Delivery is limited to these towns — city and ZIP are constrained to match.
const DELIVERY_CITIES = ["Fairview", "Mio"];
const DELIVERY_ZIPS = ["48647", "48621"];
const DELIVERY_STATE = "MI"; // Michigan-only delivery area.

// Local delivery availability (switched on, inside the day's delivery hours, and
// only while the shop is open; all set in Pilot Light) is computed in the shop's
// timezone — see deliveryOpenNow in lib/status.

type Address = { line1: string; line2: string; city: string; state: string; zip: string };
const EMPTY_ADDRESS: Address = {
  line1: "",
  line2: "",
  city: "",
  state: DELIVERY_STATE,
  zip: "",
};

export default function CheckoutForm({
  appId,
  locationId,
  squareEnv,
  hours,
  deliveryEnabled,
  deliveryHours,
}: {
  appId: string;
  locationId: string;
  squareEnv: string;
  hours: WeekHours;
  /** Local delivery on/off and its hours each day (the shop's settings). */
  deliveryEnabled: boolean;
  deliveryHours: WeekHours;
}) {
  const { items, subtotalCents, clear, remove } = useCart();
  const router = useRouter();
  const lines = useMemo(
    () => items.map((i) => ({ variationId: i.variationId, qty: i.qty, custom: i.custom })),
    [items],
  );
  const methods = availableMethods();

  const cardRef = useRef<SquareCard | null>(null);
  const [cardReady, setCardReady] = useState(false);
  // The latest quote; none while the cart is empty.
  const [quote, setQuote] = useState<Totals | null>(null);
  const totals = lines.length > 0 ? quote : null;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Field problems, by input id: each shows under its field, and Pay moves focus to the first.
  const [fieldErrs, setFieldErrs] = useState<Record<string, string>>({});
  const fieldProps = (id: string) => ({
    "aria-invalid": fieldErrs[id] ? true : undefined,
    "aria-describedby": fieldErrs[id] ? `${id}-err` : undefined,
  });
  const clearErr = (id: string) =>
    setFieldErrs((e) => {
      if (!e[id]) return e;
      const next = { ...e };
      delete next[id];
      return next;
    });
  const [placed, setPlaced] = useState<{
    orderId: string;
    totalCents: number;
    method: FulfillmentMethod;
  } | null>(null);

  const [chosenMethod, setMethod] = useState<FulfillmentMethod>("pickup");
  // Whether local delivery is currently within its 9 AM–2 PM window. null until
  // hydrated on the client (computed from the clock, so it stays null on the
  // server to avoid a hydration mismatch), then refreshed every minute.
  const [deliveryAvailable, setDeliveryAvailable] = useState<boolean | null>(null);
  // Delivery chosen while its window is closed (or it closes mid-session) counts as pickup, so an unavailable
  // method can never be submitted.
  const method: FulfillmentMethod = deliveryAvailable === false && chosenMethod === "delivery" ? "pickup" : chosenMethod;
  // Today's delivery hours, e.g. "10 AM–2 PM" (null: none today, or switched off).
  const [deliveryWindow, setDeliveryWindow] = useState<string | null>(null);
  const deliveryNote = deliveryWindow ? `Local delivery is only available ${deliveryWindow} while we're open` : "Local delivery isn't available today";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [coupon, setCoupon] = useState("");
  const [addr, setAddr] = useState<Address>(EMPTY_ADDRESS);
  // Variation ids that sold out at checkout — drives the sold-out modal.
  const [soldOut, setSoldOut] = useState<string[] | null>(null);
  // Set when ordering was paused at checkout — drives the paused modal.
  const [paused, setPaused] = useState<string | null>(null);

  // Load the Square SDK and mount the card field once.
  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;

    async function init() {
      const url = SDK_URL[squareEnv === "production" ? "production" : "sandbox"];
      if (!window.Square) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = url;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("Failed to load payment form."));
          document.head.appendChild(s);
        });
      }
      if (cancelled || !window.Square) return;
      try {
        const payments = window.Square.payments(appId, locationId);
        const card = await payments.card({ style: cardStyle() }).catch(() => payments.card());
        await card.attach("#card-container");
        if (cancelled) return;
        cardRef.current = card;
        setCardReady(true);
      } catch {
        setError("Couldn't load the payment form. Please refresh.");
      }
    }
    init().catch(() => setError("Couldn't load the payment form. Please refresh."));

    return () => {
      cancelled = true;
    };
  }, [appId, locationId, squareEnv, items.length]);

  // Live subtotal/discount/tax/fee/total — re-quotes when the cart, method,
  // email, or coupon changes (email drives any vendor discount; the coupon its
  // own). Debounced so typing doesn't fire a request per keystroke.
  useEffect(() => {
    if (lines.length === 0) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      fetch("/api/order/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          method,
          email: email.trim() || undefined,
          couponCode: coupon.trim() || undefined,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (!cancelled && d.ok) setQuote(d);
        })
        .catch(() => {});
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lines, method, email, coupon]);

  // Track the local-delivery window on the client and refresh it each minute.
  useEffect(() => {
    const delivery = { enabled: deliveryEnabled, hours: deliveryHours };
    const check = () => {
      const now = new Date();
      setDeliveryAvailable(deliveryOpenNow(now, hours, delivery));
      setDeliveryWindow(deliveryWindowToday(now, delivery));
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, [hours, deliveryEnabled, deliveryHours]);


  useEffect(() => {
    if (placed) window.scrollTo({ top: 0, behavior: "auto" });
  }, [placed]);

  // Focus trap, Escape to close + focus return for the paused / sold-out modals.
  const pausedRef = useRef<HTMLDivElement>(null);
  const soldOutRef = useRef<HTMLDivElement>(null);
  useDialog(!!paused, dismissPaused, pausedRef);
  useDialog(!!(soldOut && soldOut.length), dismissSoldOut, soldOutRef);

  async function handlePay() {
    setError(null);
    const errs: Record<string, string> = {};
    if (!name.trim()) errs["co-name"] = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs["co-email"] = "Please enter a valid email so we can send order updates.";
    if (method === "delivery") {
      if (!addr.line1.trim()) errs["co-line1"] = "Please enter your street address.";
      if (!addr.city.trim()) errs["co-city"] = "Please choose your city.";
      if (!addr.zip.trim()) errs["co-zip"] = "Please choose your ZIP.";
    }
    setFieldErrs(errs);
    const firstBad = Object.keys(errs)[0];
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }
    if (!cardRef.current) {
      setError("Payment form isn't ready yet.");
      return;
    }
    setSubmitting(true);
    try {
      const recaptchaToken = await getRecaptchaToken();
      const result = await cardRef.current.tokenize();
      if (result.status !== "OK" || !result.token) {
        setError(result.errors?.[0]?.message ?? "Please check your card details.");
        setSubmitting(false);
        return;
      }
      const res = await fetch("/api/order/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          customer: { name, email, phone, note },
          sourceId: result.token,
          fulfillment: {
            method,
            address: method === "delivery" ? addr : undefined,
          },
          couponCode: coupon.trim() || undefined,
          recaptchaToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        // Ordering was paused — nothing was charged. Show the modal (cart clears on dismiss).
        if (res.status === 409 && data.paused) {
          setPaused(data.message || "Online ordering is temporarily unavailable, check back soon!");
          setSubmitting(false);
          return;
        }
        // Sold out between cart and charge — nothing was charged. Show the modal.
        if (res.status === 409 && Array.isArray(data.soldOut) && data.soldOut.length > 0) {
          setSoldOut(data.soldOut as string[]);
          setSubmitting(false);
          return;
        }
        setError(data.message ?? "Payment could not be processed.");
        setSubmitting(false);
        return;
      }
      setPlaced({ orderId: data.orderId, totalCents: data.totalCents, method: data.method });
      clear();
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    border: "2px solid var(--charcoal)",
    backgroundColor: "var(--paper)",
    color: "var(--charcoal)",
    boxShadow: "2px 2px 0 var(--charcoal)",
  };

  // Shared "locked" look, brand-consistent: drop the pop shadow (that's what
  // reads as pressable), mute the fill to the warm tan, dash the border, and use
  // muted text — so it's unmistakably disabled. Same language as the out-of-stock
  // button in ProductCard.
  const disabledFieldStyle: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    border: "2px dashed var(--stone)",
    backgroundColor: "var(--border)",
    color: "var(--ash)",
    boxShadow: "none",
    cursor: "not-allowed",
  };

  // --- Confirmation ---
  if (placed) {
    const deliver = placed.method === "delivery";
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-lg">
        <span className="badge mb-4">
          <span className="badge-dot" /> Order confirmed
        </span>
        <h1 className="text-3xl md:text-4xl mb-3">Thanks, {name || "friend"}! 🎉</h1>
        <p style={{ color: "var(--ash)" }}>
          Your order is in.{" "}
          {deliver
            ? "We'll get it ready and out for local delivery, and send a confirmation shortly."
            : "We'll have it ready for pickup and send a confirmation shortly."}
        </p>
        <div
          className="mt-6 inline-block rounded-2xl px-6 py-4"
          style={{ backgroundColor: "var(--paper)", border: "2px solid var(--charcoal)" }}
        >
          <p className="text-sm" style={{ color: "var(--stone)" }}>
            {deliver ? "Local delivery" : "Pickup"} · Order #
            {placed.orderId.slice(-8).toUpperCase()}
          </p>
          <p className="text-2xl mt-1" style={{ fontFamily: "var(--font-fredoka)" }}>
            {formatCents(placed.totalCents)}
          </p>
        </div>
        <div className="mt-8">
          <Link href="/order" className="btn-pop">
            Order more
          </Link>
        </div>
      </div>
    );
  }

  // --- Empty cart ---
  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl mb-3">Your cart is empty</h1>
        <p className="mb-6" style={{ color: "var(--ash)" }}>
          Add a drink and come back to check out.
        </p>
        <Link href="/order" className="btn-pop">
          Browse drinks
        </Link>
      </div>
    );
  }

  const soldOutItems = soldOut
    ? items.filter((i) => soldOut.includes(i.variationId))
    : [];
  function dismissSoldOut() {
    soldOut?.forEach((id) => remove(id));
    setSoldOut(null);
  }
  function dismissPaused() {
    clear();
    router.push("/order");
  }

  return (
    <div className="container mx-auto px-4 py-10 grid lg:grid-cols-2 gap-10 max-w-5xl">
      {/* Paused modal — nothing was charged; dismissing clears the cart. */}
      {paused && (
        <div
          ref={pausedRef}
          role="dialog"
          aria-modal="true"
          aria-label="Ordering paused"
          onClick={dismissPaused}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(43,38,48,0.55)",
            display: "grid",
            placeItems: "center",
            padding: "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-pop"
            style={{ maxWidth: 440, width: "100%", padding: "24px", background: "var(--paper)" }}
          >
            <h3 className="text-2xl mb-2">Ordering is paused</h3>
            <p style={{ color: "var(--ash)", marginBottom: 20 }}>{paused}</p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn-pop" onClick={dismissPaused}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sold-out modal — nothing was charged; dismissing removes the items. */}
      {soldOut && soldOutItems.length > 0 && (
        <div
          ref={soldOutRef}
          role="dialog"
          aria-modal="true"
          aria-label="Item sold out"
          onClick={dismissSoldOut}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(43,38,48,0.55)",
            display: "grid",
            placeItems: "center",
            padding: "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-pop"
            style={{ maxWidth: 440, width: "100%", padding: "24px", background: "var(--paper)" }}
          >
            <h3 className="text-2xl mb-2">Just sold out</h3>
            <p style={{ color: "var(--ash)", marginBottom: 12 }}>
              Sorry — {soldOutItems.length === 1 ? "this drink" : "these drinks"} sold out
              before your order went through, so you weren’t charged.{" "}
              {soldOutItems.length === 1 ? "It’s" : "They’re"} been removed from your cart:
            </p>
            <ul style={{ margin: "0 0 20px", paddingLeft: 18 }}>
              {soldOutItems.map((i) => (
                <li key={i.variationId} style={{ fontWeight: 600, color: "var(--charcoal)" }}>
                  {i.productName} · {i.variationName}
                </li>
              ))}
            </ul>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn-pop" onClick={dismissSoldOut}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Left: fulfillment + customer + payment */}
      <div>
        <h1 className="text-3xl md:text-4xl mb-6">Checkout</h1>

        {/* Fulfillment method selector */}
        {methods.length > 1 && (
          <div className="flex gap-2 mb-6" role="group" aria-label="Pickup or delivery">
            {methods.map((m) => {
              const active = method === m;
              // Delivery is greyed out outside today's delivery hours, while closed, or when it's switched off.
              const disabled = m === "delivery" && deliveryAvailable === false;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  aria-pressed={active}
                  disabled={disabled}
                  aria-label={disabled ? `Local delivery unavailable: ${deliveryNote}` : undefined}
                  title={disabled ? deliveryNote : undefined}
                  className="flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors"
                  style={{
                    fontFamily: "var(--font-fredoka)",
                    border: disabled
                      ? "2px dashed var(--stone)"
                      : "2px solid var(--charcoal)",
                    backgroundColor: disabled
                      ? "var(--border)"
                      : active
                        ? "var(--pink-soft)"
                        : "var(--paper)",
                    color: disabled
                      ? "var(--ash)"
                      : active
                        ? "var(--magenta-ink)"
                        : "var(--charcoal)",
                    boxShadow: !disabled && active ? "2px 2px 0 var(--charcoal)" : "none",
                    cursor: disabled ? "not-allowed" : "pointer",
                  }}
                >
                  {METHOD_LABEL[m]}
                </button>
              );
            })}
          </div>
        )}

        {/* Explain the disabled delivery button when the window is closed. */}
        {methods.includes("delivery") && deliveryAvailable === false && (
          <p
            className="mb-6 rounded-lg px-3 py-2 text-sm"
            style={{ backgroundColor: "var(--teal-soft)", color: "var(--teal-deep)" }}
          >
            <span aria-hidden="true">🚚</span>{" "}
            {deliveryWindow ? (
              <>
                Local delivery is available <strong>{deliveryWindow}</strong> while we&rsquo;re open.
              </>
            ) : (
              <>Local delivery isn&rsquo;t available today.</>
            )}
          </p>
        )}

        <h2 className="text-xl mb-3" style={{ fontFamily: "var(--font-fredoka)" }}>
          {method === "delivery" ? "Delivery details" : "Pickup details"}
        </h2>
        {method === "delivery" && (
          <p
            className="mb-3 rounded-lg px-3 py-2 text-sm"
            style={{ backgroundColor: "var(--teal-soft)", color: "var(--teal-deep)" }}
          >
            <span aria-hidden="true">🚚</span>{" "}
            {deliveryWindow ? (
              <>
                Local delivery is available <strong>{deliveryWindow}</strong> while we&rsquo;re open.
              </>
            ) : (
              <>Local delivery isn&rsquo;t available today.</>
            )}
          </p>
        )}
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="co-name">Full name *</FieldLabel>
            <input
              id="co-name"
              {...fieldProps("co-name")}
              aria-required="true"
              value={name}
              onChange={(e) => { clearErr("co-name"); setName(e.target.value); }}
              autoComplete="name"
              className="w-full rounded-xl px-4 py-2.5 outline-none"
              style={inputStyle}
            />
            <FieldError id="co-name" msg={fieldErrs["co-name"]} />
          </div>
          <div>
            <FieldLabel htmlFor="co-email">Email (for receipt &amp; order updates) *</FieldLabel>
            <input
              id="co-email"
              {...fieldProps("co-email")}
              aria-required="true"
              value={email}
              onChange={(e) => { clearErr("co-email"); setEmail(e.target.value); }}
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-xl px-4 py-2.5 outline-none"
              style={inputStyle}
            />
            <FieldError id="co-email" msg={fieldErrs["co-email"]} />
          </div>
          <div>
            <FieldLabel htmlFor="co-phone">{method === "delivery" ? "Phone *" : "Phone"}</FieldLabel>
            <input
              id="co-phone"
              aria-required={method === "delivery" || undefined}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
              autoComplete="tel"
              className="w-full rounded-xl px-4 py-2.5 outline-none"
              style={inputStyle}
            />
          </div>

          {/* Delivery address */}
          {method === "delivery" && (
            <>
              <div>
                <FieldLabel htmlFor="co-line1">Street address *</FieldLabel>
                <input
                  id="co-line1"
                  {...fieldProps("co-line1")}
                  aria-required="true"
                  value={addr.line1}
                  onChange={(e) => { clearErr("co-line1"); setAddr({ ...addr, line1: e.target.value }); }}
                  autoComplete="address-line1"
                  className="w-full rounded-xl px-4 py-2.5 outline-none"
                  style={inputStyle}
                />
                <FieldError id="co-line1" msg={fieldErrs["co-line1"]} />
              </div>
              <div>
                <FieldLabel htmlFor="co-line2">Apt / unit (optional)</FieldLabel>
                <input
                  id="co-line2"
                  value={addr.line2}
                  onChange={(e) => setAddr({ ...addr, line2: e.target.value })}
                  autoComplete="address-line2"
                  className="w-full rounded-xl px-4 py-2.5 outline-none"
                  style={inputStyle}
                />
              </div>
              <div>
                <FieldLabel htmlFor="co-city">City *</FieldLabel>
                <div className="relative">
                  <select
                    id="co-city"
                    {...fieldProps("co-city")}
                    aria-required="true"
                    value={addr.city}
                    onChange={(e) => { clearErr("co-city"); setAddr({ ...addr, city: e.target.value }); }}
                    autoComplete="address-level2"
                    className="appearance-none w-full rounded-xl pl-4 pr-9 py-2.5 outline-none cursor-pointer"
                    style={{ ...inputStyle, color: addr.city ? "var(--charcoal)" : "var(--stone)" }}
                  >
                    <option value="">City *</option>
                    {DELIVERY_CITIES.map((c) => (
                      <option key={c} value={c} style={{ color: "var(--charcoal)" }}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <SelectChevron />
                </div>
                <FieldError id="co-city" msg={fieldErrs["co-city"]} />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <FieldLabel htmlFor="co-state">State (Michigan only)</FieldLabel>
                  <div className="relative">
                    <select
                      id="co-state"
                      value={addr.state}
                      disabled
                      title="Delivery is available in Michigan only"
                      className="appearance-none w-full rounded-xl pl-4 pr-9 py-2.5 outline-none cursor-not-allowed"
                      style={disabledFieldStyle}
                    >
                      {US_STATES.filter((s) => s.code === DELIVERY_STATE).map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <LockGlyph />
                  </div>
                </div>
                <div className="w-36">
                  <FieldLabel htmlFor="co-zip">ZIP *</FieldLabel>
                  <div className="relative">
                    <select
                      id="co-zip"
                      {...fieldProps("co-zip")}
                      aria-required="true"
                      value={addr.zip}
                      onChange={(e) => { clearErr("co-zip"); setAddr({ ...addr, zip: e.target.value }); }}
                      autoComplete="postal-code"
                      className="appearance-none w-full rounded-xl pl-4 pr-9 py-2.5 outline-none cursor-pointer"
                      style={{ ...inputStyle, color: addr.zip ? "var(--charcoal)" : "var(--stone)" }}
                    >
                      <option value="">ZIP *</option>
                      {DELIVERY_ZIPS.map((z) => (
                        <option key={z} value={z} style={{ color: "var(--charcoal)" }}>
                          {z}
                        </option>
                      ))}
                    </select>
                    <SelectChevron />
                  </div>
                  <FieldError id="co-zip" msg={fieldErrs["co-zip"]} />
                </div>
              </div>
            </>
          )}

          <div>
            <FieldLabel htmlFor="co-note">Order notes (optional)</FieldLabel>
            <textarea
              id="co-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="w-full rounded-xl px-4 py-2.5 outline-none resize-none"
              style={inputStyle}
            />
          </div>
        </div>

        <h2 className="text-xl mt-7 mb-3" style={{ fontFamily: "var(--font-fredoka)" }}>
          Payment
        </h2>
        <div
          id="card-container"
          className="rounded-xl p-1 min-h-14"
          style={{ border: "2px solid var(--charcoal)", backgroundColor: "var(--paper)" }}
        />
        {!cardReady && !error && (
          <p className="mt-2 text-sm" style={{ color: "var(--stone)" }}>
            Loading secure payment form…
          </p>
        )}
      </div>

      {/* Right: order summary */}
      <div>
        <div className="card-pop p-6 lg:sticky lg:top-24">
          <h2 className="text-xl mb-4" style={{ fontFamily: "var(--font-fredoka)" }}>
            Order summary
          </h2>
          <ul className="space-y-2.5 mb-4">
            {items.map((i) => (
              <li key={i.lineId} className="flex justify-between gap-3 text-sm">
                <span style={{ color: "var(--charcoal)" }}>
                  {i.qty} × {i.productName}
                  <span style={{ color: "var(--stone)" }}> ({i.variationName})</span>
                  {i.customSummary && (
                    <span className="block text-xs" style={{ color: "var(--stone)" }}>
                      {i.customSummary}
                    </span>
                  )}
                </span>
                <span className="whitespace-nowrap font-semibold">
                  {formatCents(i.priceCents * i.qty)}
                </span>
              </li>
            ))}
          </ul>

          {/* Coupon code */}
          <div className="pt-4" style={{ borderTop: "1px solid var(--border)" }}>
            <label
              htmlFor="coupon"
              className="block text-sm mb-1.5"
              style={{ color: "var(--ash)", fontFamily: "var(--font-fredoka)" }}
            >
              Have a coupon code?
            </label>
            <input
              id="coupon"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              placeholder="Enter code"
              aria-label="Coupon code"
              autoCapitalize="characters"
              autoComplete="off"
              className="w-full rounded-xl px-4 py-2.5 outline-none uppercase"
              style={inputStyle}
            />
            {coupon.trim() && totals?.appliedCouponCode && (
              <p className="mt-1.5 text-sm" style={{ color: "var(--teal-deep)" }}>
                Code {totals.appliedCouponCode} applied 🎉
              </p>
            )}
            {coupon.trim() && totals?.couponValid === false && (
              <p className="mt-1.5 text-sm" style={{ color: "var(--magenta-deep)" }}>
                That code isn’t valid.
              </p>
            )}
          </div>

          <div className="space-y-1.5 pt-4 mt-1" style={{ borderTop: "1px solid var(--border)" }}>
            <Row label="Subtotal" value={formatCents(totals?.subtotalCents ?? subtotalCents)} />
            {totals && totals.discountCents > 0 && (
              <Row
                label={
                  totals.appliedCouponCode
                    ? `Coupon (${totals.appliedCouponCode})`
                    : "Vendor discount"
                }
                value={`-${formatCents(totals.discountCents)}`}
              />
            )}
            {method === "delivery" && (
              <Row label="Local delivery" value={totals ? formatCents(totals.feeCents) : "—"} />
            )}
            <Row label="Tax" value={totals ? formatCents(totals.taxCents) : "—"} muted />
            <div
              className="flex justify-between text-lg pt-2 mt-1"
              style={{ borderTop: "1px solid var(--border)", fontFamily: "var(--font-fredoka)" }}
            >
              <span>Total</span>
              <span style={{ color: "var(--magenta-deep)" }}>
                {totals ? formatCents(totals.totalCents) : formatCents(subtotalCents)}
              </span>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 text-sm rounded-lg px-3 py-2"
              style={{ backgroundColor: "var(--pink-soft)", color: "var(--magenta-ink)" }}
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handlePay}
            disabled={submitting || !cardReady}
            className="btn-pop w-full mt-5"
            style={
              submitting || !cardReady
                ? { opacity: 0.6, cursor: "not-allowed", boxShadow: "none" }
                : undefined
            }
          >
            {submitting
              ? "Placing order…"
              : `Pay ${formatCents(totals?.totalCents ?? subtotalCents)}`}
          </button>
          <p className="mt-3 text-xs text-center" style={{ color: "var(--stone)" }}>
            {method === "delivery" ? "Local delivery" : "Pickup at the shop"} · secure
            payment by Square
          </p>
          <p className="mt-2 text-xs text-center" style={{ color: "var(--stone)" }}>
            <RecaptchaNote />
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex justify-between text-sm">
      <span style={{ color: muted ? "var(--stone)" : "var(--ash)" }}>{label}</span>
      <span style={{ color: "var(--charcoal)" }}>{value}</span>
    </div>
  );
}
