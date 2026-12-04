import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { categories, type Category } from "@/db/schema";

export const categoryRepository = {
  async findAllOrdered(): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.nameEn));
  },

  async findBySlug(slug: string): Promise<Category | undefined> {
    const [row] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    return row;
  },
};
