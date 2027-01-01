"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { SECOND } from "@/lib/dates";
import { styleName } from "@/lib/drinks";
import { formatCents } from "@/lib/money";
import type { Product } from "@/lib/pricing";
import { Board } from "../Board";
import { Button } from "../Button";
import { Pills } from "../Choices";
import Cup from "../Cup";
import Title from "../Title";
import { WhyFull } from "./CartDrawer";
import { useCart } from "./CartProvider";

const SAID_FOR = 1.2 * SECOND;

/** A photo that's missing or broken shows a cup. */
function ProductImage({ product, backdrop }: { product: Product; backdrop: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative flex h-60 items-end justify-center overflow-hidden [--counter-high:1.6rem]" style={{ backgroundColor: backdrop }}>
      {product.imageUrl && !failed ? (
        <Image src={product.imageUrl} alt={product.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" onError={() => setFailed(true)} />
      ) : (
        <>
          <div className="counter" />
          <div className="cup-shadow relative mb-2 w-33">
            <Cup mix={product.mix} />
          </div>
        </>
      )}
    </div>
  );
}

/** Beside the name of a drink that can be had sugar-free. */
const Leaf = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" role="img" aria-label="Sugar-free" stroke="var(--leaf-line)" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M13 3c0 5.5-3 8.5-7.5 8.5C4 11.5 3 10 3 8.5 3 5 6 3 13 3Z" fill="var(--leaf-light)" />
    <path d="M5 11.5C6.5 9 8.5 7.5 11 6.5" fill="none" />
  </svg>
);

/** `backdrop`: the color behind the cup. `onCustomize`: opens the drink builder with it. */
export default function ProductCard({ product, backdrop, onCustomize }: { product: Product; backdrop: string; onCustomize?: () => void }) {
  const { add, isFull } = useCart();
  const { id, name, description, available, variations, style } = product;
  const [pickedId, setPickedId] = useState<string>();
  const [sugarFree, setSugarFree] = useState(false);
  const size = variations.find((v) => v.id === pickedId && v.available) ?? variations.find((v) => v.available) ?? variations[0];
  const isAllTaken = available && isFull(id);

  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), SAID_FOR);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <Board className="flex overflow-hidden">
      <div className={`flex min-w-0 flex-1 flex-col ${available ? "" : "opacity-60"}`}>
        <div className="relative">
          <ProductImage product={product} backdrop={backdrop} />
          {!available && (
            <div className="absolute top-2 right-2">
              <span className="sold-out">Sold Out</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-1.5">
            <Title as="h3" look="drink">
              {name}
            </Title>
            {(style === "sugar-free" || style === "either") && <Leaf />}
          </div>
          {description && <p className="mt-1.5 leading-snug text-ash">{description}</p>}

          {style === "either" && (
            <div className="mt-3">
              <Pills look="card" label={`${name}, regular or sugar-free`} options={[false, true].map((v) => ({ key: styleName(v), label: styleName(v), picked: v === sugarFree, onPick: () => setSugarFree(v) }))} />
            </div>
          )}
          {variations.length > 1 && (
            <div className="mt-3">
              <Pills
                look="card"
                label={`${name}, size`}
                options={variations.map((v) => ({
                  key: v.id,
                  label: (
                    <>
                      {v.name} · {formatCents(v.priceCents)}
                      {v.sale && <s className="price-was ml-1">{formatCents(v.priceCents + v.sale.offCents)}</s>}
                    </>
                  ),
                  picked: v.id === size.id,
                  disabled: !v.available,
                  onPick: () => setPickedId(v.id),
                }))}
              />
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            {size && (
              <p className="flex flex-wrap items-center gap-1.5">
                <span className="price">{formatCents(size.priceCents)}</span>
                {size.sale && (
                  <>
                    <s className="price-was text-sm">{formatCents(size.priceCents + size.sale.offCents)}</s>
                    <span className="sale-chip">{size.sale.name}</span>
                  </>
                )}
              </p>
            )}
            <div className="flex items-center gap-2">
              {available && onCustomize && (
                <Button look="line" kind="small" onClick={onCustomize} aria-label={`Customize ${name}`}>
                  Customize
                </Button>
              )}
              {available ? (
                <Button
                  kind="small"
                  disabled={isAllTaken}
                  aria-label={`Add ${name}`}
                  onClick={() => {
                    add({ variationId: size.id, sugarFree: style === "either" ? sugarFree : null, build: null, name });
                    setAdded((n) => n + 1);
                  }}
                >
                  {added ? "Added ✓" : "Add"}
                </Button>
              ) : (
                <Button look="locked" kind="small" disabled>
                  Out of stock
                </Button>
              )}
              <span className="sr-only" aria-live="polite">
                {added ? `${name} added to cart` : ""}
              </span>
            </div>
          </div>
          {isAllTaken && (
            <div className="text-right">
              <WhyFull />
            </div>
          )}
        </div>
      </div>
    </Board>
  );
}
