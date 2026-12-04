"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import { shopService, type UpsertShopInput } from "@/services/shop.service";

export async function saveShopProfileAction(input: UpsertShopInput) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/shop");
  const result = await shopService.upsertSellerShop(session.user.id, input);

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/shop");
    revalidatePath(`/shops/${result.data.slug}`);
  }

  return result;
}
