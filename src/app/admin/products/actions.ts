"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import { moderationService } from "@/services/moderation.service";

export async function toggleProductHiddenAction(
  productId: string,
  isHidden: boolean,
) {
  await requireRole(["ADMIN"], "/admin/products");
  const res = await moderationService.setProductHidden(productId, isHidden);

  if (res.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath(`/products/${res.data.slug}`);
  }

  return res;
}
