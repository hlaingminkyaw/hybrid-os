import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { analyticsEventTypeEnum } from "./enums";
import { products, shops } from "./marketplace";

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    eventType: analyticsEventTypeEnum("event_type").notNull(),
    /** Optional channel for DIRECT_CONTACT_CLICK: MESSENGER | VIBER | PHONE */
    channel: text("channel"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("analytics_events_shop_type_created_idx").on(
      t.shopId,
      t.eventType,
      t.createdAt,
    ),
    index("analytics_events_product_type_idx").on(t.productId, t.eventType),
  ],
);

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEvents.$inferInsert;
