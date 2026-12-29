import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { CartProvider } from "@/components/order/CartProvider";
import Paused from "@/components/order/Paused";
import Storefront from "@/components/order/Storefront";
import { PageHead } from "@/components/PageHead";
import { Script } from "@/components/Title";
import { openState } from "@/lib/dates";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Order Online — Dirty Sodas, Lemonade & More",
  description: "Order Soady Poppers drinks online for pickup or delivery — hand-crafted dirty sodas, fresh-squeezed lemonade, energy refreshers and more, made fresh in Fairview, MI.",
};

export default async function OrderPage() {
  const shop = await getShop();
  const { settings } = shop;
  if (!settings.acceptingOrders) return <Paused message={settings.pausedMessage} />;
  const { open, until } = openState(new Date(), settings.hours);
  return (
    <>
      <PageHead
        wash="pink"
        badge="Pickup & delivery"
        title={
          <>
            Order <Script>Online</Script>
          </>
        }
      >
        <p className="mx-auto mt-4 mb-6 max-w-xl text-lg text-ash">Made fresh to order. Add your favorites to the cart and check out in a snap.</p>
        <Button look="line" href="/menu">
          Browse the full menu
        </Button>
      </PageHead>
      {!open && <p className="bg-lemon-soft px-4 py-2.5 text-center text-sm">We’re closed right now — order anytime and we’ll have it ready at the next opening.{until && ` ${until}.`}</p>}
      <CartProvider shop={shop}>
        <Storefront />
      </CartProvider>
    </>
  );
}
