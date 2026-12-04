import "server-only";

import { asc } from "drizzle-orm";

import { db } from "@/db";
import { categories, type Category } from "@/db/schema";

export const categoryRepository = {
  async findAllOrdered(): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.nameEn));
  },
};
