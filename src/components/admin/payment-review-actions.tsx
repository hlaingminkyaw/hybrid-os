"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

import {
  approvePaymentSlipAction,
  rejectPaymentSlipAction,
} from "@/app/admin/payments/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PaymentReviewActions({ slipId }: { slipId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  function handleApprove() {
    if (
      !window.confirm(
        "ဤငွေလွှဲပြေစာကို အတည်ပြုပြီး Plan / Boost ကို ချက်ချင်း ဖွင့်ပေးမည်လား?",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await approvePaymentSlipAction(slipId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        "အတည်ပြုပြီးပါပြီ — Direct Contact / Boost ကို အလိုအလျောက် ဖွင့်ပေးပြီးပါပြီ။",
      );
      router.refresh();
    });
  }

  function handleReject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await rejectPaymentSlipAction(slipId, reason);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("ပြေစာကို ငြင်းပယ်ပြီးပါပြီ။");
      setShowReject(false);
      setReason("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={handleApprove}
        >
          <CheckCircle2 className="size-4" />
          <span>{isPending ? "လုပ်ဆောင်နေသည်..." : "Approve & ဖွင့်ပေးမည်"}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => setShowReject((v) => !v)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircle className="size-4" />
          <span>Reject</span>
        </Button>
      </div>

      {showReject && (
        <form onSubmit={handleReject} className="flex flex-col gap-2 sm:flex-row">
          <Input
            required
            minLength={3}
            maxLength={300}
            placeholder="ငြင်းပယ်ရသည့် အကြောင်းပြချက် (ဥပမာ — Transaction ID မကိုက်ညီပါ)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-8 text-xs"
          />
          <Button
            type="submit"
            size="sm"
            variant="destructive"
            disabled={isPending}
            className="h-8 shrink-0"
          >
            အတည်ပြု ငြင်းပယ်မည်
          </Button>
        </form>
      )}
    </div>
  );
}
