import "server-only";

import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  paymentSlips,
  products,
  shops,
  users,
  type NewPaymentSlip,
  type PaymentSlip,
} from "@/db/schema";
import type { PaymentSlipStatus } from "@/lib/monetization-config";

export interface SellerPaymentSlipItem {
  slip: PaymentSlip;
  productTitle: string | null;
  productSlug: string | null;
}

export interface AdminPaymentSlipItem {
  slip: PaymentSlip;
  shop: {
    id: string;
    name: string;
    slug: string;
    directContactUnlockedUntil: Date | null;
  };
  ownerEmail: string;
  ownerName: string;
  product: {
    id: string;
    title: string;
    slug: string;
    boostedUntil: Date | null;
  } | null;
}

export const paymentSlipRepository = {
  async create(data: NewPaymentSlip): Promise<PaymentSlip> {
    const [created] = await db.insert(paymentSlips).values(data).returning();
    return created;
  },

  async findByIdWithContext(
    slipId: string,
  ): Promise<AdminPaymentSlipItem | undefined> {
    const [row] = await db
      .select({
        slip: paymentSlips,
        shop: {
          id: shops.id,
          name: shops.name,
          slug: shops.slug,
          directContactUnlockedUntil: shops.directContactUnlockedUntil,
        },
        ownerEmail: users.email,
        ownerName: users.name,
        productId: products.id,
        productTitle: products.title,
        productSlug: products.slug,
        productBoostedUntil: products.boostedUntil,
      })
      .from(paymentSlips)
      .innerJoin(shops, eq(paymentSlips.shopId, shops.id))
      .innerJoin(users, eq(shops.ownerId, users.id))
      .leftJoin(products, eq(paymentSlips.productId, products.id))
      .where(eq(paymentSlips.id, slipId))
      .limit(1);

    if (!row) return undefined;

    return {
      slip: row.slip,
      shop: row.shop,
      ownerEmail: row.ownerEmail,
      ownerName: row.ownerName,
      product:
        row.productId && row.productTitle && row.productSlug
          ? {
              id: row.productId,
              title: row.productTitle,
              slug: row.productSlug,
              boostedUntil: row.productBoostedUntil,
            }
          : null,
    };
  },

  async findByShopId(shopId: string): Promise<SellerPaymentSlipItem[]> {
    const rows = await db
      .select({
        slip: paymentSlips,
        productTitle: products.title,
        productSlug: products.slug,
      })
      .from(paymentSlips)
      .leftJoin(products, eq(paymentSlips.productId, products.id))
      .where(eq(paymentSlips.shopId, shopId))
      .orderBy(desc(paymentSlips.createdAt));

    return rows;
  },

  async findAllForAdmin(
    statusFilter?: PaymentSlipStatus,
  ): Promise<AdminPaymentSlipItem[]> {
    const query = db
      .select({
        slip: paymentSlips,
        shop: {
          id: shops.id,
          name: shops.name,
          slug: shops.slug,
          directContactUnlockedUntil: shops.directContactUnlockedUntil,
        },
        ownerEmail: users.email,
        ownerName: users.name,
        productId: products.id,
        productTitle: products.title,
        productSlug: products.slug,
        productBoostedUntil: products.boostedUntil,
      })
      .from(paymentSlips)
      .innerJoin(shops, eq(paymentSlips.shopId, shops.id))
      .innerJoin(users, eq(shops.ownerId, users.id))
      .leftJoin(products, eq(paymentSlips.productId, products.id));

    const rows = statusFilter
      ? await query
          .where(eq(paymentSlips.status, statusFilter))
          .orderBy(desc(paymentSlips.createdAt))
      : await query.orderBy(desc(paymentSlips.createdAt));

    return rows.map((row) => ({
      slip: row.slip,
      shop: row.shop,
      ownerEmail: row.ownerEmail,
      ownerName: row.ownerName,
      product:
        row.productId && row.productTitle && row.productSlug
          ? {
              id: row.productId,
              title: row.productTitle,
              slug: row.productSlug,
              boostedUntil: row.productBoostedUntil,
            }
          : null,
    }));
  },

  async countPending(): Promise<number> {
    const [row] = await db
      .select({ total: count() })
      .from(paymentSlips)
      .where(eq(paymentSlips.status, "PENDING"));
    return row?.total ?? 0;
  },

  /**
   * Atomically mark a PENDING slip as APPROVED and activate the corresponding
   * shop Direct Contact entitlement or product Boost expiry via Neon `db.batch()`.
   */
  async approveAndGrantEntitlement(params: {
    slipId: string;
    reviewerId: string;
    entitlement:
      | { kind: "DIRECT_CONTACT"; shopId: string; unlockedUntil: Date }
      | { kind: "PRODUCT_BOOST"; productId: string; boostedUntil: Date };
  }): Promise<boolean> {
    const now = new Date();
    const approveSlipQuery = db
      .update(paymentSlips)
      .set({
        status: "APPROVED",
        reviewedBy: params.reviewerId,
        reviewedAt: now,
        rejectionReason: null,
      })
      .where(
        and(
          eq(paymentSlips.id, params.slipId),
          eq(paymentSlips.status, "PENDING"),
        ),
      )
      .returning({ id: paymentSlips.id });

    if (params.entitlement.kind === "DIRECT_CONTACT") {
      const unlockShopQuery = db
        .update(shops)
        .set({ directContactUnlockedUntil: params.entitlement.unlockedUntil })
        .where(eq(shops.id, params.entitlement.shopId));

      const [updatedRows] = await db.batch([approveSlipQuery, unlockShopQuery]);
      return updatedRows.length > 0;
    }

    const boostProductQuery = db
      .update(products)
      .set({ boostedUntil: params.entitlement.boostedUntil })
      .where(eq(products.id, params.entitlement.productId));

    const [updatedRows] = await db.batch([approveSlipQuery, boostProductQuery]);
    return updatedRows.length > 0;
  },

  async markRejected(
    slipId: string,
    reviewerId: string,
    rejectionReason: string,
  ): Promise<boolean> {
    const updated = await db
      .update(paymentSlips)
      .set({
        status: "REJECTED",
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        rejectionReason,
      })
      .where(
        and(eq(paymentSlips.id, slipId), eq(paymentSlips.status, "PENDING")),
      )
      .returning({ id: paymentSlips.id });
    return updated.length > 0;
  },
};
