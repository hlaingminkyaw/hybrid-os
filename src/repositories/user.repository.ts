import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users, type User } from "@/db/schema";
import type { UserRole } from "@/lib/auth";

export const userRepository = {
  async findById(id: string): Promise<User | undefined> {
    const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return row;
  },

  async updateRole(id: string, role: UserRole): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();
    return updated;
  },

  async updatePhoneNumber(
    id: string,
    phoneNumber: string,
  ): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ phoneNumber })
      .where(eq(users.id, id))
      .returning();
    return updated;
  },
};
