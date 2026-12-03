import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { orderStatusEnum } from "./enums";
import { products, shops } from "./marketplace";

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderCode: text("order_code").notNull().unique(),
    buyerId: text("buyer_id").references(() => users.id, {
      onDelete: "set null",
    }),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    // Snapshot of product details at order time
    productTitle: text("product_title").notNull(),
    unitPriceMmk: integer("unit_price_mmk").notNull(),
    quantity: integer("quantity").notNull().default(1),
    totalPriceMmk: integer("total_price_mmk").notNull(),
    // Buyer / delivery details
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    deliveryTownship: text("delivery_township").notNull(),
    note: text("note"),
    status: orderStatusEnum("status").notNull().default("PENDING"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("orders_quantity_positive", sql`${t.quantity} > 0`),
    check("orders_unit_price_non_negative", sql`${t.unitPriceMmk} >= 0`),
    check("orders_total_price_non_negative", sql`${t.totalPriceMmk} >= 0`),
    index("orders_shop_id_idx").on(t.shopId),
    index("orders_buyer_id_idx").on(t.buyerId),
    index("orders_status_idx").on(t.status),
    index("orders_created_at_idx").on(t.createdAt),
  ],
);

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
