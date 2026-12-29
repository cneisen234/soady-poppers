// The shop's tables. Money is in whole cents and rates in basis points (600 is 6%). Pilot Light's demo is made from this file too.

import { sql } from "drizzle-orm";
import type { WeekHours } from "@/lib/dates";
import type { Recipe } from "@/lib/drinks";
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  check,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

type DeliveryAddress = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
};

export const orderStatus = pgEnum("order_status", [
  "new",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
  "refunded",
]);

export const fulfillmentMethod = pgEnum("fulfillment_method", [
  "pickup",
  "delivery",
  "shipping",
]);

export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "completed",
  "failed",
  "refunded",
]);

export const couponKind = pgEnum("coupon_kind", ["percent", "fixed"]);

const id = uuid("id").primaryKey().defaultRandom();
const times = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const categories = pgTable("categories", {
  id,
  name: text("name").notNull(),
  /** The bases its drinks can be made on (custom_bases); none for what can't be customized, like lattes. */
  baseIds: jsonb("base_ids").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  sort: integer("sort").notNull().default(0),
  ...times,
});

export const products = pgTable(
  "products",
  {
    id,
    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    description: text("description"),
    available: boolean("available").notNull().default(true),
    hidden: boolean("hidden").notNull().default(false),
    /** The one drink that's built from nothing. */
    isCustom: boolean("is_custom").notNull().default(false),
    /** Null when it can't be customized. */
    recipe: jsonb("recipe").$type<Recipe>(),
    /** In place of its category's. */
    baseIds: jsonb("base_ids").$type<string[]>(),
    /** Comes regular or sugar-free, though it can't be customized. */
    styleChoice: boolean("style_choice").notNull().default(false),
    sugarFreeOnly: boolean("sugar_free_only").notNull().default(false),
    regularOnly: boolean("regular_only").notNull().default(false),
    /** Null for the shop's own rate, 0 for no tax. */
    taxRateBps: integer("tax_rate_bps"),
    trackInventory: boolean("track_inventory").notNull().default(false),
    stock: integer("stock").notNull().default(0),
    sort: integer("sort").notNull().default(0),
    ...times,
  },
  (t) => [
    index("products_category_idx").on(t.categoryId),
    index("products_sort_idx").on(t.sort),
  ],
);

export const variations = pgTable(
  "variations",
  {
    id,
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    priceCents: integer("price_cents").notNull(),
    sku: text("sku"),
    available: boolean("available").notNull().default(true),
    soldOut: boolean("sold_out").notNull().default(false),
    sort: integer("sort").notNull().default(0),
    ...times,
  },
  (t) => [index("variations_product_idx").on(t.productId)],
);

export const productImages = pgTable(
  "product_images",
  {
    id,
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    /** UploadThing's name for the file; Pilot Light removes a photo by it. */
    utKey: text("ut_key"),
    alt: text("alt"),
    sort: integer("sort").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("product_images_product_idx").on(t.productId)],
);

export const orders = pgTable(
  "orders",
  {
    id,
    /** The number the customer and the shop see. */
    shortId: text("short_id").notNull(),
    status: orderStatus("status").notNull().default("new"),
    method: fulfillmentMethod("method").notNull(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email"),
    customerPhone: text("customer_phone"),
    address: jsonb("address").$type<DeliveryAddress>(),
    note: text("note"),
    subtotalCents: integer("subtotal_cents").notNull(),
    discountCents: integer("discount_cents").notNull().default(0),
    couponCode: text("coupon_code"),
    taxCents: integer("tax_cents").notNull(),
    feeCents: integer("fee_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    ...times,
  },
  (t) => [
    uniqueIndex("orders_short_id_key").on(t.shortId),
    index("orders_status_idx").on(t.status),
    index("orders_created_idx").on(t.createdAt),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id,
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    /** Empty once the size is deleted. The names and prices below stay as they were sold. */
    variationId: uuid("variation_id").references(() => variations.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    variationName: text("variation_name").notNull(),
    /** What the shop has to know to make it: "Sugar-free", or everything in a built one. */
    customSummary: text("custom_summary"),
    unitPriceCents: integer("unit_price_cents").notNull(),
    qty: integer("qty").notNull(),
    lineTotalCents: integer("line_total_cents").notNull(),
    taxable: boolean("taxable").notNull().default(true),
    taxRateBps: integer("tax_rate_bps").notNull().default(0),
    taxCents: integer("tax_cents").notNull().default(0),
    productDiscountId: uuid("product_discount_id").references(() => productDiscounts.id, { onDelete: "set null" }),
    /** What the sale took off the whole line. */
    productDiscountCents: integer("product_discount_cents").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const payments = pgTable(
  "payments",
  {
    id,
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    squarePaymentId: text("square_payment_id"),
    status: paymentStatus("status").notNull().default("pending"),
    amountCents: integer("amount_cents").notNull(),
    ...times,
  },
  (t) => [
    uniqueIndex("payments_square_id_key").on(t.squarePaymentId),
    index("payments_order_idx").on(t.orderId),
  ],
);

export const vendorDiscounts = pgTable(
  "vendor_discounts",
  {
    id,
    email: text("email").notNull(),
    discountBps: integer("discount_bps").notNull(),
    label: text("label"),
    ...times,
  },
  (t) => [uniqueIndex("vendor_discounts_email_key").on(t.email)],
);

export const coupons = pgTable(
  "coupons",
  {
    id,
    code: text("code").notNull(),
    kind: couponKind("kind").notNull().default("percent"),
    /** For a percent coupon; amount_off_cents is for a fixed one. */
    discountBps: integer("discount_bps").notNull().default(0),
    amountOffCents: integer("amount_off_cents"),
    active: boolean("active").notNull().default(true),
    label: text("label"),
    ...times,
  },
  (t) => [uniqueIndex("coupons_code_key").on(t.code)],
);

export const customBases = pgTable("custom_bases", {
  id,
  name: text("name").notNull(),
  availableRegular: boolean("available_regular").notNull().default(true),
  availableSugarFree: boolean("available_sugar_free").notNull().default(false),
  /** What it becomes in a sugar-free drink: Coke → Coke Zero. */
  sugarFreeId: uuid("sugar_free_id").references((): AnyPgColumn => customBases.id, { onDelete: "set null" }),
  active: boolean("active").notNull().default(true),
  ...times,
});

export const customSyrups = pgTable("custom_syrups", {
  id,
  name: text("name").notNull(),
  availableRegular: boolean("available_regular").notNull().default(true),
  availableSugarFree: boolean("available_sugar_free").notNull().default(false),
  active: boolean("active").notNull().default(true),
  ...times,
});

export const customMilks = pgTable("custom_milks", {
  id,
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
  ...times,
});

export const customToppings = pgTable("custom_toppings", {
  id,
  name: text("name").notNull(),
  availableRegular: boolean("available_regular").notNull().default(true),
  availableSugarFree: boolean("available_sugar_free").notNull().default(true),
  active: boolean("active").notNull().default(true),
  ...times,
});

/** One row. */
export const settings = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    acceptingOrders: boolean("accepting_orders").notNull().default(true),
    pausedMessage: text("paused_message"),
    taxRateBps: integer("tax_rate_bps").notNull().default(600),
    /** Each, up to the "flat" count; then one price; then free from the "free" count. */
    deliveryPerItemCents: integer("delivery_per_item_cents").notNull().default(200),
    deliveryFlatCents: integer("delivery_flat_cents").notNull().default(500),
    deliveryFlatMinItems: integer("delivery_flat_min_items").notNull().default(5),
    deliveryFreeMinItems: integer("delivery_free_min_items").notNull().default(10),
    /** Flavors in a built drink before each costs extra, and the most it can have. */
    customFreeSyrups: integer("custom_free_syrups").notNull().default(2),
    customMaxSyrups: integer("custom_max_syrups").notNull().default(5),
    addonSyrupCents: integer("addon_syrup_cents").notNull().default(50),
    addonCaffeineCents: integer("addon_caffeine_cents").notNull().default(100),
    addonElectrolyteCents: integer("addon_electrolyte_cents").notNull().default(100),
    addonMilkCents: integer("addon_milk_cents").notNull().default(50),
    /** The shop's; delivery has its own, and needs the shop open too. */
    hours: jsonb("hours").$type<WeekHours>(),
    deliveryEnabled: boolean("delivery_enabled").notNull().default(true),
    deliveryHours: jsonb("delivery_hours")
      .$type<WeekHours>()
      .notNull()
      .default(sql`'{"0":{"open":10,"close":14},"1":{"open":10,"close":14},"2":{"open":10,"close":14},"3":{"open":10,"close":14},"4":{"open":10,"close":14},"5":{"open":10,"close":14},"6":{"open":10,"close":14}}'::jsonb`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("settings_singleton", sql`${t.id} = 1`)],
);

export const productDiscountKind = pgEnum("product_discount_kind", ["fixed", "percent"]);

/** Sales (lib/product-discounts.ts); ends_at is empty for one that runs until it's switched off. */
export const productDiscounts = pgTable(
  "product_discounts",
  {
    id,
    name: text("name").notNull(),
    kind: productDiscountKind("kind").notNull().default("fixed"),
    amountOffCents: integer("amount_off_cents"),
    discountBps: integer("discount_bps"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    active: boolean("active").notNull().default(true),
    ...times,
  },
  (t) => [
    index("product_discounts_live_idx").on(t.active, t.startsAt, t.endsAt),
    check(
      "product_discounts_amount",
      sql`(${t.kind} = 'fixed' AND ${t.amountOffCents} > 0 AND ${t.discountBps} IS NULL) OR (${t.kind} = 'percent' AND ${t.discountBps} > 0 AND ${t.discountBps} <= 10000 AND ${t.amountOffCents} IS NULL)`,
    ),
    check("product_discounts_window", sql`${t.endsAt} IS NULL OR ${t.endsAt} > ${t.startsAt}`),
  ],
);

export const productDiscountTargets = pgTable(
  "product_discount_targets",
  {
    id,
    discountId: uuid("discount_id")
      .notNull()
      .references(() => productDiscounts.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }),
    variationId: uuid("variation_id").references(() => variations.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("product_discount_targets_discount_idx").on(t.discountId),
    check("product_discount_targets_one", sql`num_nonnulls(${t.categoryId}, ${t.productId}, ${t.variationId}) = 1`),
  ],
);
