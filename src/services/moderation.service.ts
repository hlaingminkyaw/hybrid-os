import "server-only";

import {
  adminModerationRepository,
  type AdminProductItem,
  type AdminShopItem,
} from "@/repositories/admin-moderation.repository";

export const moderationService = {
  async listShops(): Promise<AdminShopItem[]> {
    return adminModerationRepository.listShops();
  },

  async setShopVerified(shopId: string, isVerified: boolean) {
    const updated = await adminModerationRepository.setShopVerified(
      shopId,
      isVerified,
    );
    if (!updated) {
      return { ok: false as const, error: "ဆိုင်အချက်အလက် မတွေ့ပါ။" };
    }
    return { ok: true as const, data: updated };
  },

  async setShopBanned(shopId: string, isBanned: boolean) {
    const updated = await adminModerationRepository.setShopBanned(
      shopId,
      isBanned,
    );
    if (!updated) {
      return { ok: false as const, error: "ဆိုင်အချက်အလက် မတွေ့ပါ။" };
    }
    return { ok: true as const, data: updated };
  },

  async listProducts(): Promise<AdminProductItem[]> {
    return adminModerationRepository.listProducts(60);
  },

  async setProductHidden(productId: string, isHidden: boolean) {
    const updated = await adminModerationRepository.setProductHidden(
      productId,
      isHidden,
    );
    if (!updated) {
      return { ok: false as const, error: "ပစ္စည်း မတွေ့ပါ။" };
    }
    return { ok: true as const, data: updated };
  },

  async getModerationCounts() {
    return adminModerationRepository.getModerationCounts();
  },
};
