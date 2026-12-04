import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  vector,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { hybridModeEnum, stockStatusEnum } from "./enums";

export const shops = pgTable(
  "shops",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    bio: text("bio"),
    logoUrl: text("logo_url"),
    region: text("region"),
    township: text("township"),
    // Direct contact links (unlocked via Direct Contact plan in Flow B)
    messengerUrl: text("messenger_url"),
    viberPhone: text("viber_phone"),
    phone: text("phone"),
    // Entitlement & trust
    directContactUnlockedUntil: timestamp("direct_contact_unlocked_until", {
      withTimezone: true,
    }),
    isVerified: boolean("is_verified").notNull().default(false),
    isBanned: boolean("is_banned").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("shops_township_idx").on(t.township),
    index("shops_is_verified_idx").on(t.isVerified),
  ],
);

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  nameEn: text("name_en").notNull(),
  nameMm: text("name_mm").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    /** Whole Kyats (MMK), e.g. 15000 -> "15,000 MMK" */
    priceMmk: integer("price_mmk").notNull(),
    stockStatus: stockStatusEnum("stock_status").notNull().default("IN_STOCK"),
    images: text("images")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    hybridMode: hybridModeEnum("hybrid_mode").notNull().default("IN_PLATFORM"),
    isPublished: boolean("is_published").notNull().default(true),
    isHidden: boolean("is_hidden").notNull().default(false),
    boostedUntil: timestamp("boosted_until", { withTimezone: true }),
    /** 768-dim Gemini semantic embedding for Burmese Smart Search (T-6.1). */
    embedding: vector("embedding", { dimensions: 768 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("products_price_mmk_non_negative", sql`${t.priceMmk} >= 0`),
    index("products_shop_id_idx").on(t.shopId),
    index("products_category_id_idx").on(t.categoryId),
    index("products_price_mmk_idx").on(t.priceMmk),
    index("products_boosted_until_idx").on(t.boostedUntil),
    index("products_public_listing_idx").on(
      t.isPublished,
      t.isHidden,
      t.createdAt,
    ),
    index("products_embedding_hnsw_idx").using(
      "hnsw",
      t.embedding.op("vector_cosine_ops"),
    ),
  ],
);

export type Shop = typeof shops.$inferSelect;
export type NewShop = typeof shops.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
