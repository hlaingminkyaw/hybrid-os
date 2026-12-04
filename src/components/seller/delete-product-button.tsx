"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deleteProductAction } from "@/app/seller/products/actions";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `"${productTitle}" ကို ဖျက်ရန် သေချာပါသလား?`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await deleteProductAction(productId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("ပစ္စည်းကို ဖျက်ပြီးပါပြီ။");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleDelete}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 className="size-3.5" />
      <span>{isPending ? "ဖျက်နေသည်..." : "ဖျက်မည်"}</span>
    </Button>
  );
}
