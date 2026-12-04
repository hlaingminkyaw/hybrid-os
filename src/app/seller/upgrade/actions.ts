"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import {
  monetizationService,
  type SubmitPaymentSlipInput,
} from "@/services/monetization.service";

export async function submitPaymentSlipAction(input: SubmitPaymentSlipInput) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/upgrade");
  const result = await monetizationService.submitPaymentSlip(
    session.user.id,
    input,
  );

  if (result.ok) {
    revalidatePath("/seller/upgrade");
    revalidatePath("/admin");
    revalidatePath("/admin/payments");
  }

  return result;
}
