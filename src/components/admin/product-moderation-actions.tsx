"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { toggleProductHiddenAction } from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";

export function ProductModerationActions({
  productId,
  productTitle,
  isHidden,
}: {
  productId: string;
  productTitle: string;
  isHidden: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggleHidden() {
    startTransition(async () => {
      const res = await toggleProductHiddenAction(productId, !isHidden);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        !isHidden
          ? `"${productTitle}" ကို Marketplace မှ ဖျောက်ပြီးပါပြီ။`
          : `"${productTitle}" ကို ပြန်လည်ဖော်ပြပြီးပါပြီ။`,
      );
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="sm"
      variant={isHidden ? "outline" : "destructive"}
      disabled={isPending}
      onClick={handleToggleHidden}
    >
      {isHidden ? (
        <>
          <Eye className="size-3.5" />
          <span>ပြန်ဖော်ပြမည်</span>
        </>
      ) : (
        <>
          <EyeOff className="size-3.5" />
          <span>Spam ဖျောက်မည်</span>
        </>
      )}
    </Button>
  );
}
