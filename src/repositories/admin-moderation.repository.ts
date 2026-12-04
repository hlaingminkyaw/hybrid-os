import "server-only";

import { count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { products, shops, users, type Product, type Shop } from "@/db/schema";

export interface AdminShopItem {
  shop: Shop;
  ownerName: string;
  ownerEmail: string;
}

export interface AdminProductItem {
  product: Product;
  shopName: string;
  shopSlug: string;
  shopIsBanned: boolean;
}

export const adminModerationRepository = {
  async listShops(): Promise<AdminShopItem[]> {
    const rows = await db
      .select({
        shop: shops,
        ownerName: users.name,
        ownerEmail: users.email,
      })
      .from(shops)
      .innerJoin(users, eq(shops.ownerId, users.id))
      .orderBy(desc(shops.createdAt));

    return rows;
  },

  async setShopVerified(
    shopId: string,
    isVerified: boolean,
  ): Promise<Shop | undefined> {
    const [updated] = await db
      .update(shops)
      .set({ isVerified })
      .where(eq(shops.id, shopId))
      .returning();
    return updated;
  },

  async setShopBanned(
    shopId: string,
    isBanned: boolean,
  ): Promise<Shop | undefined> {
    const [updated] = await db
      .update(shops)
      .set({ isBanned })
      .where(eq(shops.id, shopId))
      .returning();
    return updated;
  },

  async listProducts(limit = 50): Promise<AdminProductItem[]> {
    const rows = await db
      .select({
        product: products,
        shopName: shops.name,
        shopSlug: shops.slug,
        shopIsBanned: shops.isBanned,
      })
      .from(products)
      .innerJoin(shops, eq(products.shopId, shops.id))
      .orderBy(desc(products.createdAt))
      .limit(limit);

    return rows;
  },

  async setProductHidden(
    productId: string,
    isHidden: boolean,
  ): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set({ isHidden })
      .where(eq(products.id, productId))
      .returning();
    return updated;
  },

  async getModerationCounts(): Promise<{
    totalShops: number;
    verifiedShops: number;
    hiddenProducts: number;
  }> {
    const [[shopRow], [verifiedRow], [hiddenRow]] = await Promise.all([
      db.select({ total: count() }).from(shops),
      db
        .select({ total: count() })
        .from(shops)
        .where(eq(shops.isVerified, true)),
      db
        .select({ total: count() })
        .from(products)
        .where(eq(products.isHidden, true)),
    ]);

    return {
      totalShops: shopRow?.total ?? 0,
      verifiedShops: verifiedRow?.total ?? 0,
      hiddenProducts: hiddenRow?.total ?? 0,
    };
  },
};
