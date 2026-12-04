import "server-only";

import {
  and,
  asc,
  cosineDistance,
  count,
  desc,
  eq,
  gte,
  ilike,
  isNotNull,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { db } from "@/db";
import {
  categories,
  products,
  shops,
  type NewProduct,
  type Product,
  type Shop,
} from "@/db/schema";

export interface ProductWithCategory extends Product {
  categoryNameMm: string | null;
  categoryNameEn: string | null;
}

export interface PublicProductListItem {
  product: Product;
  shop: Pick<
    Shop,
    "id" | "name" | "slug" | "logoUrl" | "region" | "township" | "isVerified"
  >;
  category: {
    id: string;
    nameMm: string;
    nameEn: string;
    slug: string;
  } | null;
}

export interface PublicProductDetail {
  product: Product;
  shop: Shop;
  category: {
    id: string;
    nameMm: string;
    nameEn: string;
    slug: string;
  } | null;
}

export type MarketplaceSort = "featured" | "newest" | "price_asc" | "price_desc";

export interface PublicListingFilters {
  q?: string;
  categoryId?: string;
  minPriceMmk?: number;
  maxPriceMmk?: number;
  sort?: MarketplaceSort;
  limit?: number;
  offset?: number;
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

  async findPublicListings(filters: PublicListingFilters): Promise<{
    items: PublicProductListItem[];
    total: number;
  }> {
    const conditions: SQL[] = [
      eq(products.isPublished, true),
      eq(products.isHidden, false),
      eq(shops.isBanned, false),
    ];

    if (filters.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }
    if (typeof filters.minPriceMmk === "number") {
      conditions.push(gte(products.priceMmk, filters.minPriceMmk));
    }
    if (typeof filters.maxPriceMmk === "number") {
      conditions.push(lte(products.priceMmk, filters.maxPriceMmk));
    }
    if (filters.q?.trim()) {
      const pattern = `%${filters.q.trim()}%`;
      const keywordCond = or(
        ilike(products.title, pattern),
        ilike(products.description, pattern),
        ilike(shops.name, pattern),
        sql`array_to_string(${products.tags}, ' ') ILIKE ${pattern}`,
      );
      if (keywordCond) {
        conditions.push(keywordCond);
      }
    }

    const whereClause = and(...conditions);

    const activeBoostOrder = sql`CASE WHEN ${products.boostedUntil} > now() THEN 1 ELSE 0 END DESC`;

    const orderByClauses = (() => {
      switch (filters.sort) {
        case "price_asc":
          return [asc(products.priceMmk), desc(products.createdAt)];
        case "price_desc":
          return [desc(products.priceMmk), desc(products.createdAt)];
        case "newest":
          return [desc(products.createdAt)];
        case "featured":
        default:
          return [activeBoostOrder, desc(products.createdAt)];
      }
    })();

    const limit = Math.min(Math.max(filters.limit ?? 24, 1), 60);
    const offset = Math.max(filters.offset ?? 0, 0);

    const [rows, [countRow]] = await Promise.all([
      db
        .select({
          product: products,
          shop: {
            id: shops.id,
            name: shops.name,
            slug: shops.slug,
            logoUrl: shops.logoUrl,
            region: shops.region,
            township: shops.township,
            isVerified: shops.isVerified,
          },
          categoryId: categories.id,
          categoryNameMm: categories.nameMm,
          categoryNameEn: categories.nameEn,
          categorySlug: categories.slug,
        })
        .from(products)
        .innerJoin(shops, eq(products.shopId, shops.id))
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(whereClause)
        .orderBy(...orderByClauses)
        .limit(limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(products)
        .innerJoin(shops, eq(products.shopId, shops.id))
        .where(whereClause),
    ]);

    return {
      items: rows.map((r) => ({
        product: r.product,
        shop: r.shop,
        category:
          r.categoryId && r.categoryNameMm && r.categoryNameEn && r.categorySlug
            ? {
                id: r.categoryId,
                nameMm: r.categoryNameMm,
                nameEn: r.categoryNameEn,
                slug: r.categorySlug,
              }
            : null,
      })),
      total: countRow?.total ?? 0,
    };
  },

  async findPublicBySlug(slug: string): Promise<PublicProductDetail | undefined> {
    const [row] = await db
      .select({
        product: products,
        shop: shops,
        categoryId: categories.id,
        categoryNameMm: categories.nameMm,
        categoryNameEn: categories.nameEn,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(shops, eq(products.shopId, shops.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(products.slug, slug),
          eq(products.isPublished, true),
          eq(products.isHidden, false),
          eq(shops.isBanned, false),
        ),
      )
      .limit(1);

    if (!row) return undefined;

    return {
      product: row.product,
      shop: row.shop,
      category:
        row.categoryId &&
        row.categoryNameMm &&
        row.categoryNameEn &&
        row.categorySlug
          ? {
              id: row.categoryId,
              nameMm: row.categoryNameMm,
              nameEn: row.categoryNameEn,
              slug: row.categorySlug,
            }
          : null,
    };
  },

  async findRelatedPublic(
    productId: string,
    shopId: string,
    categoryId: string | null,
    limit = 4,
  ): Promise<PublicProductListItem[]> {
    const matchCond = categoryId
      ? or(eq(products.categoryId, categoryId), eq(products.shopId, shopId))
      : eq(products.shopId, shopId);

    const rows = await db
      .select({
        product: products,
        shop: {
          id: shops.id,
          name: shops.name,
          slug: shops.slug,
          logoUrl: shops.logoUrl,
          region: shops.region,
          township: shops.township,
          isVerified: shops.isVerified,
        },
        categoryId: categories.id,
        categoryNameMm: categories.nameMm,
        categoryNameEn: categories.nameEn,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(shops, eq(products.shopId, shops.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          ne(products.id, productId),
          eq(products.isPublished, true),
          eq(products.isHidden, false),
          eq(shops.isBanned, false),
          matchCond,
        ),
      )
      .orderBy(desc(products.createdAt))
      .limit(limit);

    return rows.map((r) => ({
      product: r.product,
      shop: r.shop,
      category:
        r.categoryId && r.categoryNameMm && r.categoryNameEn && r.categorySlug
          ? {
              id: r.categoryId,
              nameMm: r.categoryNameMm,
              nameEn: r.categoryNameEn,
              slug: r.categorySlug,
            }
          : null,
    }));
  },

  async updateEmbedding(productId: string, embedding: number[]): Promise<void> {
    await db
      .update(products)
      .set({ embedding })
      .where(eq(products.id, productId));
  },

  async findPublicByVectorSimilarity(params: {
    embedding: number[];
    minPriceMmk?: number;
    maxPriceMmk?: number;
    limit?: number;
  }): Promise<PublicProductListItem[]> {
    const distance = cosineDistance(products.embedding, params.embedding);
    const conditions: SQL[] = [
      eq(products.isPublished, true),
      eq(products.isHidden, false),
      eq(shops.isBanned, false),
      isNotNull(products.embedding),
    ];

    if (typeof params.minPriceMmk === "number") {
      conditions.push(gte(products.priceMmk, params.minPriceMmk));
    }
    if (typeof params.maxPriceMmk === "number") {
      conditions.push(lte(products.priceMmk, params.maxPriceMmk));
    }

    const rows = await db
      .select({
        product: products,
        shop: {
          id: shops.id,
          name: shops.name,
          slug: shops.slug,
          logoUrl: shops.logoUrl,
          region: shops.region,
          township: shops.township,
          isVerified: shops.isVerified,
        },
        categoryId: categories.id,
        categoryNameMm: categories.nameMm,
        categoryNameEn: categories.nameEn,
        categorySlug: categories.slug,
        distance,
      })
      .from(products)
      .innerJoin(shops, eq(products.shopId, shops.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(asc(distance))
      .limit(Math.min(Math.max(params.limit ?? 12, 1), 24));

    return rows.map((r) => ({
      product: r.product,
      shop: r.shop,
      category:
        r.categoryId && r.categoryNameMm && r.categoryNameEn && r.categorySlug
          ? {
              id: r.categoryId,
              nameMm: r.categoryNameMm,
              nameEn: r.categoryNameEn,
              slug: r.categorySlug,
            }
          : null,
    }));
  },
};
