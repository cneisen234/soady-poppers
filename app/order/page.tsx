import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { CartProvider } from "@/components/order/CartProvider";
import Paused from "@/components/order/Paused";
import Storefront from "@/components/order/Storefront";
import Sign from "@/components/Sign";
import { openState } from "@/lib/dates";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Order Online — Dirty Sodas, Lemonade & More",
  description: "Order Soady Poppers drinks online for pickup or delivery — hand-crafted dirty sodas, fresh-squeezed lemonade, energy refreshers and more, made fresh in Fairview, MI.",
};

export default async function OrderPage({ searchParams }: PageProps<"/order">) {
  const [shop, { drink }] = await Promise.all([getShop(), searchParams]);
  const { settings } = shop;
  if (!settings.acceptingOrders) return <Paused message={settings.pausedMessage} />;
  const { open, until } = openState(new Date(), settings.hours);
  const opensWith = typeof drink === "string" ? drink : undefined;
  return (
    <CartProvider shop={shop}>
      <Storefront key={opensWith} opensWith={opensWith}>
        <Sign as="h1" look="page" color="berry" label="Pickup & delivery">
          Order Online
        </Sign>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Button look="paper" href="/menu">
            Browse the full menu
          </Button>
          {!open && <p className="board px-5 py-3">We’re closed right now — order anytime and we’ll have it ready at the next opening.{until && ` ${until}.`}</p>}
        </div>
      </Storefront>
    </CartProvider>
  );
}
