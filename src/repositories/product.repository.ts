import "server-only";

import { and, count, desc, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import {
  categories,
  products,
  type NewProduct,
  type Product,
} from "@/db/schema";

export interface ProductWithCategory extends Product {
  categoryNameMm: string | null;
  categoryNameEn: string | null;
}

export const productRepository = {
  async findByIdForShop(
    id: string,
    shopId: string,
  ): Promise<Product | undefined> {
    const [row] = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.shopId, shopId)))
      .limit(1);
    return row;
  },

  async findByShopId(shopId: string): Promise<ProductWithCategory[]> {
    const rows = await db
      .select({
        product: products,
        categoryNameMm: categories.nameMm,
        categoryNameEn: categories.nameEn,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.shopId, shopId))
      .orderBy(desc(products.createdAt));

    return rows.map((r) => ({
      ...r.product,
      categoryNameMm: r.categoryNameMm,
      categoryNameEn: r.categoryNameEn,
    }));
  },

  async findPublicByShopId(shopId: string): Promise<Product[]> {
    return db
      .select()
      .from(products)
      .where(
        and(
          eq(products.shopId, shopId),
          eq(products.isPublished, true),
          eq(products.isHidden, false),
        ),
      )
      .orderBy(desc(products.boostedUntil), desc(products.createdAt));
  },

  async countByShopId(shopId: string): Promise<number> {
    const [row] = await db
      .select({ total: count() })
      .from(products)
      .where(eq(products.shopId, shopId));
    return row?.total ?? 0;
  },

  async slugExists(slug: string, excludeProductId?: string): Promise<boolean> {
    const whereClause = excludeProductId
      ? and(eq(products.slug, slug), ne(products.id, excludeProductId))
      : eq(products.slug, slug);

    const [row] = await db
      .select({ id: products.id })
      .from(products)
      .where(whereClause)
      .limit(1);

    return Boolean(row);
  },

  async create(data: NewProduct): Promise<Product> {
    const [created] = await db.insert(products).values(data).returning();
    return created;
  },

  async updateForShop(
    id: string,
    shopId: string,
    data: Partial<Omit<NewProduct, "id" | "shopId" | "slug" | "createdAt">>,
  ): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set(data)
      .where(and(eq(products.id, id), eq(products.shopId, shopId)))
      .returning();
    return updated;
  },

  async deleteForShop(id: string, shopId: string): Promise<boolean> {
    const deleted = await db
      .delete(products)
      .where(and(eq(products.id, id), eq(products.shopId, shopId)))
      .returning({ id: products.id });
    return deleted.length > 0;
  },
};
