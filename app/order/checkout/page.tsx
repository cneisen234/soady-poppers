import type { Metadata } from "next";
import { CartProvider } from "@/components/order/CartProvider";
import CheckoutForm from "@/components/order/CheckoutForm";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Choose pickup or local delivery and place your Soady Poppers order.",
};

export default async function CheckoutPage() {
  // These two are meant for browsers; the key that can charge stays on the server.
  const square = { appId: process.env.SQUARE_APPLICATION_ID ?? "", locationId: process.env.SQUARE_LOCATION_ID ?? "", env: process.env.SQUARE_ENV ?? "sandbox" };
  return (
    <CartProvider shop={await getShop()}>
      <CheckoutForm square={square} />
    </CartProvider>
  );
}
