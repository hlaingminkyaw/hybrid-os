import "server-only";

import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  orders,
  products,
  shops,
  type NewOrder,
  type Order,
} from "@/db/schema";
import type { OrderStatus } from "@/lib/order-constants";

export interface SellerOrderItem {
  order: Order;
  productSlug: string | null;
  productImage: string | null;
}

export interface BuyerOrderItem {
  order: Order;
  shopName: string;
  shopSlug: string;
  productSlug: string | null;
  productImage: string | null;
}

export const orderRepository = {
  async create(data: NewOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(data).returning();
    return created;
  },

  async findByShopId(
    shopId: string,
    statusFilter?: OrderStatus,
  ): Promise<SellerOrderItem[]> {
    const whereClause = statusFilter
      ? and(eq(orders.shopId, shopId), eq(orders.status, statusFilter))
      : eq(orders.shopId, shopId);

    const rows = await db
      .select({
        order: orders,
        productSlug: products.slug,
        productImages: products.images,
      })
      .from(orders)
      .leftJoin(products, eq(orders.productId, products.id))
      .where(whereClause)
      .orderBy(desc(orders.createdAt));

    return rows.map((r) => ({
      order: r.order,
      productSlug: r.productSlug,
      productImage: r.productImages?.[0] ?? null,
    }));
  },

  async countPendingByShopId(shopId: string): Promise<number> {
    const [row] = await db
      .select({ total: count() })
      .from(orders)
      .where(and(eq(orders.shopId, shopId), eq(orders.status, "PENDING")));
    return row?.total ?? 0;
  },

  async findByBuyerId(buyerId: string): Promise<BuyerOrderItem[]> {
    const rows = await db
      .select({
        order: orders,
        shopName: shops.name,
        shopSlug: shops.slug,
        productSlug: products.slug,
        productImages: products.images,
      })
      .from(orders)
      .innerJoin(shops, eq(orders.shopId, shops.id))
      .leftJoin(products, eq(orders.productId, products.id))
      .where(eq(orders.buyerId, buyerId))
      .orderBy(desc(orders.createdAt));

    return rows.map((r) => ({
      order: r.order,
      shopName: r.shopName,
      shopSlug: r.shopSlug,
      productSlug: r.productSlug,
      productImage: r.productImages?.[0] ?? null,
    }));
  },

  async updateStatusForShop(
    orderId: string,
    shopId: string,
    status: OrderStatus,
  ): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(and(eq(orders.id, orderId), eq(orders.shopId, shopId)))
      .returning();
    return updated;
  },
};
