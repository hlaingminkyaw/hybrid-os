"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle2, ShieldOff } from "lucide-react";
import { toast } from "sonner";

import {
  toggleShopBannedAction,
  toggleShopVerifiedAction,
} from "@/app/admin/shops/actions";
import { Button } from "@/components/ui/button";

export function ShopModerationActions({
  shopId,
  shopName,
  isVerified,
  isBanned,
}: {
  shopId: string;
  shopName: string;
  isVerified: boolean;
  isBanned: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggleVerified() {
    startTransition(async () => {
      const res = await toggleShopVerifiedAction(shopId, !isVerified);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        !isVerified
          ? `"${shopName}" ကို Verified OS Badge ပေးပြီးပါပြီ။`
          : `"${shopName}" မှ Verified OS Badge ရုပ်သိမ်းပြီးပါပြီ။`,
      );
      router.refresh();
    });
  }

  function handleToggleBanned() {
    if (
      !isBanned &&
      !window.confirm(
        `"${shopName}" ကို Ban လုပ်ပါက ဤဆိုင်၏ ပစ္စည်းအားလုံး Marketplace မှ ပျောက်သွားပါမည်။ ဆက်လုပ်မည်လား?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await toggleShopBannedAction(shopId, !isBanned);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        !isBanned
          ? `"${shopName}" ကို Ban လုပ်ပြီးပါပြီ။`
          : `"${shopName}" ကို ပြန်ဖွင့်ပေးပြီးပါပြီ။`,
      );
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        variant={isVerified ? "outline" : "default"}
        disabled={isPending}
        onClick={handleToggleVerified}
      >
        {isVerified ? (
          <>
            <ShieldOff className="size-3.5" />
            <span>Unverify</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="size-3.5" />
            <span>Verified OS ပေးမည်</span>
          </>
        )}
      </Button>

      <Button
        type="button"
        size="sm"
        variant={isBanned ? "outline" : "destructive"}
        disabled={isPending}
        onClick={handleToggleBanned}
      >
        <Ban className="size-3.5" />
        <span>{isBanned ? "Unban ဆိုင်" : "Ban ဆိုင်"}</span>
      </Button>
    </div>
  );
}
