"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { shop } from "@/lib/soady-poppers";
import { Button } from "./Button";
import Icon from "./Icon";

/** The phone and the order button, side by side: at the bottom of a phone, and of its menu. */
export function OrderOrCall({ onLeave }: { onLeave?: () => void }) {
  return (
    <div className="glass-teal flex items-center gap-2.5 px-3 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.6rem)]">
      <Link href={shop.phoneHref} aria-label={`Call ${shop.name}`} className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-lemon text-lemon transition-transform active:scale-95">
        <Icon name="phone" size={20} />
      </Link>
      <Button wide href="/order" onClick={onLeave}>
        Order Online
      </Button>
    </div>
  );
}

/** Stays at the bottom of a phone, except while ordering, where the cart is. */
export default function OrderBar() {
  if (usePathname().startsWith("/order")) return null;
  return (
    <div className="lg:hidden">
      {/* As high as the bar, so it never covers the end of the page. */}
      <div aria-hidden="true" className="h-[calc(env(safe-area-inset-bottom,0px)+4.1rem)]" />
      <nav aria-label="Order or call" className="fixed inset-x-0 bottom-0 z-40 [--ring:var(--lemon)]">
        <OrderOrCall />
      </nav>
    </div>
  );
}
