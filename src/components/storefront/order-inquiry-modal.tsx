"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { submitOrderInquiryAction } from "@/app/(storefront)/products/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { formatMMK } from "@/lib/format";
import { useSession } from "@/lib/auth-client";
import { MYANMAR_REGIONS } from "@/lib/myanmar-locations";
import type { CreateOrderInput } from "@/services/order.service";

const ALL_TOWNSHIPS = MYANMAR_REGIONS.flatMap((r) => r.townships);

interface OrderInquiryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productSlug: string;
  productTitle: string;
  priceMmk: number;
  shopName: string;
}

export function OrderInquiryModal({
  open,
  onOpenChange,
  productSlug,
  productTitle,
  priceMmk,
  shopName,
}: OrderInquiryModalProps) {
  const { data: session } = useSession();
  const [isPending, startTransition] = useTransition();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryTownship, setDeliveryTownship] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof CreateOrderInput, string>>
  >({});
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderCode: string;
    totalPriceMmk: number;
  } | null>(null);

  const effectiveName = customerName || session?.user.name || "";
  const effectivePhone =
    customerPhone || (session?.user.phoneNumber ?? "");

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSubmittedOrder(null);
      setFieldErrors({});
    }
    onOpenChange(nextOpen);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const res = await submitOrderInquiryAction({
        productSlug,
        customerName: effectiveName,
        customerPhone: effectivePhone,
        deliveryTownship,
        quantity,
        note,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }

      setSubmittedOrder({
        orderCode: res.data.orderCode,
        totalPriceMmk: res.data.totalPriceMmk,
      });
      toast.success(`အော်ဒါတင်ပြီးပါပြီ (${res.data.orderCode})`);
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {submittedOrder ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="size-6" />
            </div>
            <DialogHeader className="items-center text-center">
              <DialogTitle className="text-xl">အော်ဒါတင်ပြီးပါပြီ!</DialogTitle>
              <DialogDescription>
                {shopName} ဆိုင်မှ သင့်ဖုန်းနံပါတ်သို့ မကြာမီ ဆက်သွယ်အတည်ပြုပေးပါမည်။
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-lg border bg-muted/40 p-3.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Order Code</span>
                <span className="font-mono font-semibold">
                  {submittedOrder.orderCode}
                </span>
              </div>
              <Separator className="my-2" />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">စုစုပေါင်း ကျသင့်ငွေ</span>
                <span className="font-bold text-primary">
                  {formatMMK(submittedOrder.totalPriceMmk)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              {session?.user && (
                <Link href="/orders" onClick={() => handleOpenChange(false)}>
                  <Button variant="outline" className="w-full sm:w-auto">
                    ကျွန်ုပ်၏ အော်ဒါများ ကြည့်မည်
                  </Button>
                </Link>
              )}
              <Button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="w-full sm:w-auto"
              >
                ပြီးပါပြီ
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <ShoppingBag className="size-4 text-primary" />
                <span>အော်ဒါတင်မည် (Order / Inquiry)</span>
              </DialogTitle>
              <DialogDescription className="line-clamp-2">
                {productTitle} · {shopName}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Quantity & Live MMK Total */}
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2.5">
                <div>
                  <p className="text-xs text-muted-foreground">တစ်ခုဈေးနှုန်း</p>
                  <p className="font-semibold">{formatMMK(priceMmk)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="အရေအတွက် လျှော့ရန်"
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <span className="w-8 text-center font-semibold">
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                    disabled={quantity >= 99}
                    aria-label="အရေအတွက် တိုးရန်"
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="order-name">ဝယ်သူအမည် *</Label>
                <Input
                  id="order-name"
                  required
                  placeholder="ဥပမာ — မမြ"
                  value={effectiveName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                {fieldErrors.customerName && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.customerName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="order-phone">ဖုန်းနံပါတ် *</Label>
                <Input
                  id="order-phone"
                  type="tel"
                  required
                  placeholder="09xxxxxxxxx"
                  value={effectivePhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
                {fieldErrors.customerPhone && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.customerPhone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="order-township">ပို့ဆောင်မည့် မြို့နယ် *</Label>
                <Input
                  id="order-township"
                  required
                  list="order-townships"
                  placeholder="ဥပမာ — Hlaing (လှိုင်) / ရန်ကုန်"
                  value={deliveryTownship}
                  onChange={(e) => setDeliveryTownship(e.target.value)}
                />
                <datalist id="order-townships">
                  {ALL_TOWNSHIPS.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                {fieldErrors.deliveryTownship && (
                  <p className="text-xs text-destructive">
                    {fieldErrors.deliveryTownship}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="order-note">မှတ်ချက် (အရောင် / ဆိုဒ် / လိပ်စာ)</Label>
                <Textarea
                  id="order-note"
                  rows={2}
                  maxLength={500}
                  placeholder="ဥပမာ — အမဲရောင် Free size လိုချင်ပါတယ်"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {fieldErrors.note && (
                  <p className="text-xs text-destructive">{fieldErrors.note}</p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2.5 text-sm">
                <span className="font-medium">စုစုပေါင်း ကျသင့်ငွေ</span>
                <span className="text-base font-bold text-primary">
                  {formatMMK(priceMmk * quantity)}
                </span>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                >
                  မလုပ်တော့ပါ
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "တင်နေသည်..." : "အော်ဒါအတည်ပြုမည်"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
