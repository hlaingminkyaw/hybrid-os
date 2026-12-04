import "server-only";

import { and, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import { shops, type NewShop, type Shop } from "@/db/schema";

export const shopRepository = {
  async findByOwnerId(ownerId: string): Promise<Shop | undefined> {
    const [row] = await db
      .select()
      .from(shops)
      .where(eq(shops.ownerId, ownerId))
      .limit(1);
    return row;
  },

  async findBySlug(slug: string): Promise<Shop | undefined> {
    const [row] = await db
      .select()
      .from(shops)
      .where(eq(shops.slug, slug))
      .limit(1);
    return row;
  },

  async slugExists(slug: string, excludeShopId?: string): Promise<boolean> {
    const whereClause = excludeShopId
      ? and(eq(shops.slug, slug), ne(shops.id, excludeShopId))
      : eq(shops.slug, slug);

    const [row] = await db
      .select({ id: shops.id })
      .from(shops)
      .where(whereClause)
      .limit(1);

    return Boolean(row);
  },

  async create(data: NewShop): Promise<Shop> {
    const [created] = await db.insert(shops).values(data).returning();
    return created;
  },

  async updateByOwnerId(
    ownerId: string,
    data: Partial<Omit<NewShop, "id" | "ownerId" | "slug" | "createdAt">>,
  ): Promise<Shop | undefined> {
    const [updated] = await db
      .update(shops)
      .set(data)
      .where(eq(shops.ownerId, ownerId))
      .returning();
    return updated;
  },
};
