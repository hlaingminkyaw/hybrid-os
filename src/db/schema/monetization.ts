import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import {
  monetizationPlanTypeEnum,
  paymentMethodEnum,
  paymentSlipStatusEnum,
} from "./enums";
import { products, shops } from "./marketplace";

export const paymentSlips = pgTable(
  "payment_slips",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    /** Populated when `planType` is `PRODUCT_BOOST_7D`. */
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    planType: monetizationPlanTypeEnum("plan_type").notNull(),
    amountMmk: integer("amount_mmk").notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    /** Last 6 digits of KBZPay / WavePay / MMQR transaction reference. */
    transactionLast6: varchar("transaction_last6", { length: 6 }).notNull(),
    slipImageUrl: text("slip_image_url").notNull(),
    status: paymentSlipStatusEnum("status").notNull().default("PENDING"),
    reviewedBy: text("reviewed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("payment_slips_amount_positive", sql`${t.amountMmk} > 0`),
    index("payment_slips_shop_id_idx").on(t.shopId),
    index("payment_slips_status_idx").on(t.status),
    index("payment_slips_created_at_idx").on(t.createdAt),
  ],
);

export type PaymentSlip = typeof paymentSlips.$inferSelect;
export type NewPaymentSlip = typeof paymentSlips.$inferInsert;
