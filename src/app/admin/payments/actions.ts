"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import { monetizationService } from "@/services/monetization.service";

export async function approvePaymentSlipAction(slipId: string) {
  const session = await requireRole(["ADMIN"], "/admin/payments");
  const result = await monetizationService.approvePaymentSlip(
    session.user.id,
    slipId,
  );

  if (result.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/payments");
    revalidatePath("/seller");
    revalidatePath("/seller/upgrade");
    revalidatePath("/");
    revalidatePath(`/shops/${result.shopSlug}`);
    if (result.productSlug) {
      revalidatePath(`/products/${result.productSlug}`);
    }
  }

  return result;
}

export async function rejectPaymentSlipAction(slipId: string, reason: string) {
  const session = await requireRole(["ADMIN"], "/admin/payments");
  const result = await monetizationService.rejectPaymentSlip(
    session.user.id,
    slipId,
    reason,
  );

  if (result.ok) {
    revalidatePath("/admin");
    revalidatePath("/admin/payments");
    revalidatePath("/seller/upgrade");
  }

  return result;
}
