import "server-only";

import { and, count, eq, gte, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  analyticsEvents,
  orders,
  products,
  type NewAnalyticsEvent,
} from "@/db/schema";

export interface ProductAnalyticsRow {
  productId: string;
  title: string;
  slug: string;
  priceMmk: number;
  views: number;
  directClicks: number;
  ordersCount: number;
}

export interface ShopAnalyticsSummary {
  totalViews: number;
  totalDirectClicks: number;
  totalOrders: number;
  totalRevenueMmk: number;
  channelBreakdown: {
    MESSENGER: number;
    VIBER: number;
    PHONE: number;
  };
  topProducts: ProductAnalyticsRow[];
}

export const analyticsRepository = {
  async recordEvent(data: NewAnalyticsEvent): Promise<void> {
    await db.insert(analyticsEvents).values(data);
  },

  async getShopSummarySince(
    shopId: string,
    since: Date,
  ): Promise<ShopAnalyticsSummary> {
    const [
      [viewsRow],
      [clicksRow],
      channelRows,
      [orderTotalsRow],
      shopProducts,
      productEventRows,
      productOrderRows,
    ] = await Promise.all([
      db
        .select({ total: count() })
        .from(analyticsEvents)
        .where(
          and(
            eq(analyticsEvents.shopId, shopId),
            eq(analyticsEvents.eventType, "PRODUCT_VIEW"),
            gte(analyticsEvents.createdAt, since),
          ),
        ),
      db
        .select({ total: count() })
        .from(analyticsEvents)
        .where(
          and(
            eq(analyticsEvents.shopId, shopId),
            eq(analyticsEvents.eventType, "DIRECT_CONTACT_CLICK"),
            gte(analyticsEvents.createdAt, since),
          ),
        ),
      db
        .select({
          channel: analyticsEvents.channel,
          total: count(),
        })
        .from(analyticsEvents)
        .where(
          and(
            eq(analyticsEvents.shopId, shopId),
            eq(analyticsEvents.eventType, "DIRECT_CONTACT_CLICK"),
            gte(analyticsEvents.createdAt, since),
          ),
        )
        .groupBy(analyticsEvents.channel),
      db
        .select({
          totalOrders: count(),
          totalRevenueMmk: sql<number>`coalesce(sum(${orders.totalPriceMmk}), 0)::int`,
        })
        .from(orders)
        .where(
          and(
            eq(orders.shopId, shopId),
            ne(orders.status, "CANCELLED"),
            gte(orders.createdAt, since),
          ),
        ),
      db
        .select({
          id: products.id,
          title: products.title,
          slug: products.slug,
          priceMmk: products.priceMmk,
        })
        .from(products)
        .where(eq(products.shopId, shopId)),
      db
        .select({
          productId: analyticsEvents.productId,
          eventType: analyticsEvents.eventType,
          total: count(),
        })
        .from(analyticsEvents)
        .where(
          and(
            eq(analyticsEvents.shopId, shopId),
            gte(analyticsEvents.createdAt, since),
          ),
        )
        .groupBy(analyticsEvents.productId, analyticsEvents.eventType),
      db
        .select({
          productId: orders.productId,
          total: count(),
        })
        .from(orders)
        .where(
          and(
            eq(orders.shopId, shopId),
            ne(orders.status, "CANCELLED"),
            gte(orders.createdAt, since),
          ),
        )
        .groupBy(orders.productId),
    ]);

    const channelBreakdown = { MESSENGER: 0, VIBER: 0, PHONE: 0 };
    for (const row of channelRows) {
      if (row.channel === "MESSENGER") channelBreakdown.MESSENGER = row.total;
      if (row.channel === "VIBER") channelBreakdown.VIBER = row.total;
      if (row.channel === "PHONE") channelBreakdown.PHONE = row.total;
    }

    const viewsByProduct = new Map<string, number>();
    const clicksByProduct = new Map<string, number>();
    for (const row of productEventRows) {
      if (!row.productId) continue;
      if (row.eventType === "PRODUCT_VIEW") {
        viewsByProduct.set(row.productId, row.total);
      } else if (row.eventType === "DIRECT_CONTACT_CLICK") {
        clicksByProduct.set(row.productId, row.total);
      }
    }

    const ordersByProduct = new Map<string, number>();
    for (const row of productOrderRows) {
      if (!row.productId) continue;
      ordersByProduct.set(row.productId, row.total);
    }

    const topProducts: ProductAnalyticsRow[] = shopProducts
      .map((p) => ({
        productId: p.id,
        title: p.title,
        slug: p.slug,
        priceMmk: p.priceMmk,
        views: viewsByProduct.get(p.id) ?? 0,
        directClicks: clicksByProduct.get(p.id) ?? 0,
        ordersCount: ordersByProduct.get(p.id) ?? 0,
      }))
      .sort(
        (a, b) =>
          b.ordersCount * 5 +
          b.directClicks * 3 +
          b.views -
          (a.ordersCount * 5 + a.directClicks * 3 + a.views),
      )
      .slice(0, 10);

    return {
      totalViews: viewsRow?.total ?? 0,
      totalDirectClicks: clicksRow?.total ?? 0,
      totalOrders: orderTotalsRow?.totalOrders ?? 0,
      totalRevenueMmk: orderTotalsRow?.totalRevenueMmk ?? 0,
      channelBreakdown,
      topProducts,
    };
  },
};
