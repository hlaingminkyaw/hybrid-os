"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { updateOrderStatusAction } from "@/app/seller/orders/actions";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_META, type OrderStatus } from "@/lib/order-constants";

export function OrderStatusActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeStatus(nextStatus: OrderStatus) {
    if (
      nextStatus === "CANCELLED" &&
      !window.confirm("ဤအော်ဒါကို ပယ်ဖျက်ရန် သေချာပါသလား?")
    ) {
      return;
    }

    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        `အော်ဒါအခြေအနေကို "${ORDER_STATUS_META[nextStatus].shortLabel}" သို့ ပြောင်းလဲပြီးပါပြီ။`,
      );
      router.refresh();
    });
  }

  if (currentStatus === "PENDING") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={() => changeStatus("CONFIRMED")}
        >
          <Check className="size-3.5" />
          <span>အတည်ပြုမည်</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => changeStatus("CANCELLED")}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircle className="size-3.5" />
          <span>ပယ်ဖျက်မည်</span>
        </Button>
      </div>
    );
  }

  if (currentStatus === "CONFIRMED") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={() => changeStatus("DELIVERED")}
        >
          <Truck className="size-3.5" />
          <span>ပို့ဆောင်ပြီး</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => changeStatus("CANCELLED")}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircle className="size-3.5" />
          <span>ပယ်ဖျက်မည်</span>
        </Button>
      </div>
    );
  }

  return null;
}
