"use server";

import { revalidatePath } from "next/cache";

import type { OrderStatus } from "@/lib/order-constants";
import { requireRole } from "@/services/auth.service";
import { orderService } from "@/services/order.service";

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/orders");
  const result = await orderService.updateSellerOrderStatus(
    session.user.id,
    orderId,
    nextStatus,
  );

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/orders");
    revalidatePath("/orders");
  }

  return result;
}
