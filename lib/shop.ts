// The shop, read from its database for each request.

import "server-only";
import { cache } from "react";
import { asc, eq } from "drizzle-orm";
import { db, type Reader } from "@/lib/db";
import { categories, customBases, customMilks, customSyrups, customToppings, productImages, products, settings, variations } from "@/lib/db/schema";
import { baseOfCategory } from "@/lib/menu";
import type { Product, Settings, Shop } from "@/lib/pricing";
import { bestSale, salesNow } from "@/lib/product-discounts";

/** For when the owner paused ordering without writing why. */
const PAUSED = "Online ordering is temporarily unavailable, check back soon!";

async function readSettings(from: Reader) {
  const [found] = await from
    .select({
      acceptingOrders: settings.acceptingOrders,
      pausedMessage: settings.pausedMessage,
      taxRateBps: settings.taxRateBps,
      deliveryPerItemCents: settings.deliveryPerItemCents,
      deliveryFlatCents: settings.deliveryFlatCents,
      deliveryFlatMinItems: settings.deliveryFlatMinItems,
      deliveryFreeMinItems: settings.deliveryFreeMinItems,
      hours: settings.hours,
      deliveryEnabled: settings.deliveryEnabled,
      deliveryHours: settings.deliveryHours,
      builder: {
        freeSyrups: settings.customFreeSyrups,
        maxSyrups: settings.customMaxSyrups,
        syrupCents: settings.addonSyrupCents,
        caffeineCents: settings.addonCaffeineCents,
        electrolyteCents: settings.addonElectrolyteCents,
        milkCents: settings.addonMilkCents,
      },
    })
    .from(settings)
    .where(eq(settings.id, 1))
    .limit(1);
  if (!found?.hours) throw new Error("The shop's settings or its hours are missing.");
  return { ...found, hours: found.hours, pausedMessage: found.pausedMessage || PAUSED };
}

export const getSettings = cache((): Promise<Settings> => readSettings(db));

const styledOption = (t: typeof customBases | typeof customSyrups | typeof customToppings) => ({ id: t.id, name: t.name, availableRegular: t.availableRegular, availableSugarFree: t.availableSugarFree });

/** The whole shop: what's hidden is left out, what's sold out is in it as sold out. */
export async function getShop(from: Reader = db): Promise<Shop> {
  const [{ builder: prices, ...shopSettings }, cats, prods, sizes, images, sales, bases, syrups, toppings, milks] = await Promise.all([
    readSettings(from),
    from.select({ id: categories.id, name: categories.name, baseIds: categories.baseIds }).from(categories).orderBy(asc(categories.sort), asc(categories.name)),
    from
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        categoryId: products.categoryId,
        available: products.available,
        isCustom: products.isCustom,
        recipe: products.recipe,
        baseIds: products.baseIds,
        styleChoice: products.styleChoice,
        sugarFreeOnly: products.sugarFreeOnly,
        regularOnly: products.regularOnly,
        taxRateBps: products.taxRateBps,
        trackInventory: products.trackInventory,
        stock: products.stock,
      })
      .from(products)
      .where(eq(products.hidden, false))
      .orderBy(asc(products.sort), asc(products.name)),
    from
      .select({ id: variations.id, productId: variations.productId, name: variations.name, priceCents: variations.priceCents, available: variations.available, soldOut: variations.soldOut })
      .from(variations)
      .orderBy(asc(variations.sort), asc(variations.name)),
    from.select({ productId: productImages.productId, url: productImages.url }).from(productImages).orderBy(asc(productImages.sort)),
    salesNow(from),
    from.select({ ...styledOption(customBases), sugarFreeId: customBases.sugarFreeId }).from(customBases).where(eq(customBases.active, true)).orderBy(asc(customBases.name)),
    from.select(styledOption(customSyrups)).from(customSyrups).where(eq(customSyrups.active, true)).orderBy(asc(customSyrups.name)),
    from.select(styledOption(customToppings)).from(customToppings).where(eq(customToppings.active, true)).orderBy(asc(customToppings.name)),
    from.select({ id: customMilks.id, name: customMilks.name }).from(customMilks).where(eq(customMilks.active, true)).orderBy(asc(customMilks.name)),
  ]);

  const asProduct = (p: (typeof prods)[number]): Product => {
    const own = sizes
      .filter((v) => v.productId === p.id)
      .map(({ id, name, priceCents, available, soldOut }) => {
        const sale = bestSale(sales, { variationId: id, productId: p.id, categoryId: p.categoryId, priceCents });
        return { id, name, priceCents: priceCents - (sale?.offCents ?? 0), sale, available: available && !soldOut };
      });
    const left = p.trackInventory ? p.stock : null;
    // A drink's own bases go before its category's.
    const category = cats.find((c) => c.id === p.categoryId);
    const baseIds = (p.baseIds?.length ? p.baseIds : (category?.baseIds ?? [])).filter((id) => bases.some((b) => b.id === id));
    const named = (from: { id: string; name: string }[], ids: string[] = []) => ids.flatMap((id) => from.find((o) => o.id === id)?.name ?? []);
    const base = named(bases, baseIds)[0] ?? baseOfCategory(category?.name);
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      categoryId: p.categoryId,
      imageUrl: images.find((i) => i.productId === p.id)?.url ?? null,
      available: p.available && left !== 0 && own.some((v) => v.available),
      left,
      taxRateBps: p.taxRateBps,
      variations: own,
      style: !p.recipe && !p.styleChoice ? null : p.sugarFreeOnly ? "sugar-free" : p.regularOnly ? "regular" : "either",
      custom: p.recipe && baseIds.length && !p.isCustom ? { recipe: p.recipe, baseIds } : null,
      mix: base ? { base, syrups: named(syrups, p.recipe?.syrupIds), toppings: named(toppings, p.recipe?.toppingIds) } : null,
    };
  };

  const drink = prods.find((p) => p.isCustom);
  const builtDrink = drink && asProduct(drink);
  return {
    settings: shopSettings,
    categories: cats.map(({ id, name }) => ({ id, name })),
    products: prods.filter((p) => !p.isCustom).map(asProduct),
    builder: builtDrink?.available && bases.length ? { drink: builtDrink, options: { bases, syrups, toppings, milks, ...prices } } : null,
  };
}
