"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import { moderationService } from "@/services/moderation.service";

export async function toggleShopVerifiedAction(
  shopId: string,
  isVerified: boolean,
) {
  await requireRole(["ADMIN"], "/admin/shops");
  const res = await moderationService.setShopVerified(shopId, isVerified);

  if (res.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/shops");
    revalidatePath("/");
    revalidatePath(`/shops/${res.data.slug}`);
  }

  return res;
}

export async function toggleShopBannedAction(
  shopId: string,
  isBanned: boolean,
) {
  await requireRole(["ADMIN"], "/admin/shops");
  const res = await moderationService.setShopBanned(shopId, isBanned);

  if (res.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/shops");
    revalidatePath("/");
    revalidatePath(`/shops/${res.data.slug}`);
  }

  return res;
}
