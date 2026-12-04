import "server-only";

import { and, count, eq, gte } from "drizzle-orm";

import { db } from "@/db";
import { aiUsageLogs, type NewAiUsageLog } from "@/db/schema";

export type AiFeature = "LISTING_HELPER" | "SMART_SEARCH" | "AUTO_REPLY";

export const aiUsageRepository = {
  async countSince(
    userId: string,
    feature: AiFeature,
    since: Date,
  ): Promise<number> {
    const [row] = await db
      .select({ total: count() })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          eq(aiUsageLogs.feature, feature),
          gte(aiUsageLogs.createdAt, since),
        ),
      );
    return row?.total ?? 0;
  },

  async logUsage(data: NewAiUsageLog): Promise<void> {
    await db.insert(aiUsageLogs).values(data);
  },
};
