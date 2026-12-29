"use client";

import { Notice } from "../Window";
import { useCart } from "./CartProvider";

/** Says what had to leave the cart, once. */
export default function SoldOut() {
  const { soldOut, forgetSoldOut } = useCart();
  if (!soldOut.length) return null;
  const isOne = soldOut.length === 1;
  return (
    <Notice title="Just sold out" onClose={forgetSoldOut}>
      <p>
        Sorry — {isOne ? "this drink" : "these drinks"} sold out, so {isOne ? "it’s" : "they’re"} been removed from your cart. You weren’t charged.
      </p>
      <ul className="mt-3 list-disc pl-4.5 font-semibold text-charcoal">
        {soldOut.map((name, i) => (
          <li key={`${name} ${i}`}>{name}</li>
        ))}
      </ul>
    </Notice>
  );
}
