"use server";

import { revalidatePath } from "next/cache";

import { getCurrentSession } from "@/services/auth.service";
import { orderService, type CreateOrderInput } from "@/services/order.service";

export async function submitOrderInquiryAction(input: CreateOrderInput) {
  const session = await getCurrentSession();
  const result = await orderService.createOrderInquiry(
    input,
    session?.user.id ?? null,
  );

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/orders");
    revalidatePath("/orders");
  }

  return result;
}
