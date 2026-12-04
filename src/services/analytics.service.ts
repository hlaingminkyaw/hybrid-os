import "server-only";

import {
  analyticsRepository,
  type ShopAnalyticsSummary,
} from "@/repositories/analytics.repository";
import { productRepository } from "@/repositories/product.repository";
import { shopRepository } from "@/repositories/shop.repository";

export type ContactChannel = "MESSENGER" | "VIBER" | "PHONE";
const VALID_CHANNELS: readonly ContactChannel[] = ["MESSENGER", "VIBER", "PHONE"];

export interface SellerAnalyticsView extends ShopAnalyticsSummary {
  days: number;
  orderConversionRate: number;
  directClickRate: number;
}

export const analyticsService = {
  async trackProductEvent(params: {
    productSlug: string;
    eventType: "PRODUCT_VIEW" | "DIRECT_CONTACT_CLICK";
    channel?: string;
  }): Promise<boolean> {
    const detail = await productRepository.findPublicBySlug(params.productSlug);
    if (!detail) return false;

    const cleanChannel =
      params.eventType === "DIRECT_CONTACT_CLICK" &&
      params.channel &&
      (VALID_CHANNELS as readonly string[]).includes(params.channel)
        ? params.channel
        : null;

    await analyticsRepository.recordEvent({
      shopId: detail.shop.id,
      productId: detail.product.id,
      eventType: params.eventType,
      channel: cleanChannel,
    });

    return true;
  },

  async getSellerAnalytics(
    ownerId: string,
    days = 30,
  ): Promise<{ shopId: string | null; data: SellerAnalyticsView | null }> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { shopId: null, data: null };
    }

    const clampedDays = Math.min(Math.max(days, 7), 90);
    const since = new Date(Date.now() - clampedDays * 86400 * 1000);
    const summary = await analyticsRepository.getShopSummarySince(shop.id, since);

    const orderConversionRate =
      summary.totalViews > 0
        ? Number(((summary.totalOrders / summary.totalViews) * 100).toFixed(1))
        : 0;
    const directClickRate =
      summary.totalViews > 0
        ? Number(
            ((summary.totalDirectClicks / summary.totalViews) * 100).toFixed(1),
          )
        : 0;

    return {
      shopId: shop.id,
      data: {
        ...summary,
        days: clampedDays,
        orderConversionRate,
        directClickRate,
      },
    };
  },
};
