"use client";

import { useRef } from "react";
import { formatCents } from "@/lib/money";
import { Button, RoundButton, TextButton } from "../Button";
import Icon from "../Icon";
import Stepper from "../Stepper";
import Title from "../Title";
import { useDialog } from "../use-dialog";
import { lineKey, useCart } from "./CartProvider";

export default function CartDrawer() {
  const { enriched, count, subtotalCents, setQty, isFull, isOpen, openCart, closeCart } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useDialog(isOpen, closeCart, panelRef);
  // A line that goes takes its buttons with it, and the cursor would be lost with them.
  const focusHeading = () => requestAnimationFrame(() => headingRef.current?.focus());

  return (
    <>
      <div className="fixed right-5 bottom-5 z-40">
        <Button onClick={openCart}>
          <Icon name="cart" size={18} />
          Cart
          {count > 0 && (
            <span className="ml-1 inline-flex h-[1.4rem] min-w-[1.4rem] items-center justify-center rounded-full bg-bone text-xs font-bold text-magenta-deep">
              {count}
              <span className="sr-only">{count === 1 ? " item" : " items"}</span>
            </span>
          )}
        </Button>
      </div>

      <div onClick={closeCart} aria-hidden="true" className={`fixed inset-0 z-60 bg-(--behind) transition-opacity duration-300 ${isOpen ? "" : "pointer-events-none opacity-0"}`} />

      <div
        ref={panelRef}
        inert={!isOpen}
        role="dialog"
        aria-modal={isOpen || undefined}
        aria-label="Your cart"
        className={`fixed top-0 right-0 z-70 flex h-full w-full max-w-md flex-col border-l-2 border-charcoal bg-cream transition-transform duration-300 ${isOpen ? "" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b-2 border-charcoal px-5 py-4">
          <Title as="h2" look="window" ref={headingRef} tabIndex={-1}>
            Your Cart
          </Title>
          <p className="sr-only" aria-live="polite">
            {count === 0 ? "Your cart is empty" : `${count} ${count === 1 ? "item" : "items"} in your cart`}
          </p>
          <RoundButton look="close" label="Close cart" onClick={closeCart}>
            ×
          </RoundButton>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {enriched.length === 0 ? (
            <p className="mt-10 text-center text-stone">Your cart is empty — add a drink to get started!</p>
          ) : (
            <ul className="space-y-4">
              {enriched.map((item) => (
                <li key={lineKey(item)} className="flex justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold">{item.productName}</p>
                    <p className="text-xs text-stone">
                      {item.size} · {formatCents(item.unitPriceCents)}
                    </p>
                    {item.built && <p className="mt-0.5 text-xs leading-snug text-ash">{item.built}</p>}
                    <div className="mt-1.5 flex items-center gap-2">
                      <Stepper
                        count={item.qty}
                        name={item.productName}
                        full={isFull(item.productId)}
                        onChange={(qty) => {
                          if (qty === 0) focusHeading();
                          setQty(item, qty);
                        }}
                      />
                      <TextButton
                        look="quiet"
                        onClick={() => {
                          focusHeading();
                          setQty(item, 0);
                        }}
                        aria-label={`Remove ${item.productName}`}
                      >
                        Remove
                      </TextButton>
                    </div>
                    {isFull(item.productId) && <WhyFull />}
                  </div>
                  <p className="font-display font-semibold whitespace-nowrap">{formatCents(item.lineTotalCents)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {enriched.length > 0 && (
          <div className="space-y-3 border-t-2 border-charcoal px-5 py-4">
            <p className="flex items-center justify-between font-display text-lg">
              Subtotal <span className="text-magenta-deep">{formatCents(subtotalCents)}</span>
            </p>
            <p className="text-xs text-stone">Taxes &amp; any delivery fees are calculated at checkout.</p>
            <Button wide href="/order/checkout" onClick={closeCart}>
              Checkout
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

/** Why another one can't be added. */
export const WhyFull = () => <p className="mt-2 text-xs text-magenta-ink">That’s all we have left</p>;
