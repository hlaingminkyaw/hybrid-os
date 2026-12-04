"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  CreditCard,
  ReceiptText,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { submitPaymentSlipAction } from "@/app/seller/upgrade/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMMK } from "@/lib/format";
import {
  MONETIZATION_PLANS,
  MONETIZATION_PLAN_VALUES,
  PAYMENT_METHOD_VALUES,
  PLATFORM_PAYMENT_ACCOUNTS,
  type MonetizationPlanType,
  type PaymentMethod,
} from "@/lib/monetization-config";
import type { SubmitPaymentSlipInput } from "@/services/monetization.service";

export interface BoostableProductOption {
  id: string;
  title: string;
  priceMmk: number;
  isBoosted: boolean;
}

export function UpgradeCheckoutForm({
  products,
}: {
  products: BoostableProductOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [planType, setPlanType] = useState<MonetizationPlanType>(
    "DIRECT_CONTACT_MONTHLY",
  );
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("KBZPAY");
  const [transactionLast6, setTransactionLast6] = useState("");
  const [slipImageUrl, setSlipImageUrl] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof SubmitPaymentSlipInput, string>>
  >({});

  const selectedPlan = MONETIZATION_PLANS[planType];
  const selectedAccount = PLATFORM_PAYMENT_ACCOUNTS[paymentMethod];

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(selectedAccount.accountNumber);
      toast.success("ငွေလွှဲနံပါတ်ကို Copy ယူပြီးပါပြီ။");
    } catch {
      toast.error("Copy မယူနိုင်ပါ။");
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const res = await submitPaymentSlipAction({
        planType,
        productId: selectedPlan.requiresProduct ? productId : null,
        paymentMethod,
        transactionLast6,
        slipImageUrl,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }

      toast.success(
        "ငွေလွှဲပြေစာ တင်ပြီးပါပြီ။ Admin စစ်ဆေးအတည်ပြုပြီးသည်နှင့် အလိုအလျောက် ဖွင့်ပေးပါမည်။",
      );
      setTransactionLast6("");
      setSlipImageUrl("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Step 1: Select Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            <span>၁။ အစီအစဉ် (Plan) ရွေးချယ်ပါ</span>
          </CardTitle>
          <CardDescription>
            Direct Contact ဖွင့်လိုပါသလား သို့မဟုတ် ပစ္စည်း Boost လုပ်လိုပါသလား?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {MONETIZATION_PLAN_VALUES.map((id) => {
              const plan = MONETIZATION_PLANS[id];
              const selected = planType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlanType(id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-heading text-base font-semibold">
                          {plan.nameMm}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {plan.nameEn}
                        </p>
                      </div>
                      <Badge variant={selected ? "default" : "secondary"}>
                        {plan.durationDays} ရက်
                      </Badge>
                    </div>
                    <p className="text-xl font-bold text-primary">
                      {formatMMK(plan.priceMmk)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {plan.descriptionMm}
                    </p>
                    <ul className="space-y-1 pt-1 text-xs text-muted-foreground">
                      {plan.featuresMm.map((f) => (
                        <li key={f} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPlan.requiresProduct && (
            <div className="space-y-1.5 pt-2">
              <Label htmlFor="boost-product">Boost လုပ်မည့် ပစ္စည်း ရွေးချယ်ပါ *</Label>
              {products.length === 0 ? (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  Boost လုပ်ရန် ပစ္စည်းအနည်းဆုံး ၁ ခု အရင်တင်ထားရန် လိုအပ်ပါသည်။
                </p>
              ) : (
                <select
                  id="boost-product"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {formatMMK(p.priceMmk)}
                      {p.isBoosted ? " (Boosted)" : ""}
                    </option>
                  ))}
                </select>
              )}
              {fieldErrors.productId && (
                <p className="text-xs text-destructive">
                  {fieldErrors.productId}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Payment Method & Platform Receiver Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="size-4 text-primary" />
            <span>၂။ ငွေလွှဲရန် အကောင့် (KBZPay / WavePay / MMQR)</span>
          </CardTitle>
          <CardDescription>
            အောက်ပါအကောင့်သို့{" "}
            <span className="font-semibold text-foreground">
              {formatMMK(selectedPlan.priceMmk)}
            </span>{" "}
            တိတိကျကျ လွှဲပေးပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHOD_VALUES.map((method) => {
              const acc = PLATFORM_PAYMENT_ACCOUNTS[method];
              const active = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-lg border px-3 py-2.5 text-center text-xs font-medium transition sm:text-sm ${
                    active
                      ? "border-primary bg-primary/5 text-primary ring-1 ring-primary"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 rounded-xl border bg-muted/40 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">အကောင့်အမည်</span>
              <span className="font-semibold">
                {selectedAccount.accountName}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">ဖုန်း / အကောင့်နံပါတ်</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold">
                  {selectedAccount.accountNumber}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={copyAccountNumber}
                >
                  <Copy className="size-3.5" />
                  <span>Copy</span>
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">လွှဲရမည့် ပမာဏ</span>
              <span className="text-base font-bold text-primary">
                {formatMMK(selectedPlan.priceMmk)}
              </span>
            </div>
            <p className="border-t pt-2 text-xs text-muted-foreground">
              {selectedAccount.noteMm}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Upload Payment Slip & Transaction Last 6 Digits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ReceiptText className="size-4 text-primary" />
            <span>၃။ ငွေလွှဲပြေစာ (Payment Slip) တင်သွင်းပါ</span>
          </CardTitle>
          <CardDescription>
            ငွေလွှဲပြီးကြောင်း Screenshot ပုံနှင့် Transaction ID နောက်ဆုံး ၆ လုံးကို ဖြည့်သွင်းပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="transactionLast6">
              Transaction ID နောက်ဆုံး ဂဏန်း ၆ လုံး *
            </Label>
            <Input
              id="transactionLast6"
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="ဥပမာ — 482910"
              value={transactionLast6}
              onChange={(e) => setTransactionLast6(e.target.value)}
            />
            {fieldErrors.transactionLast6 && (
              <p className="text-xs text-destructive">
                {fieldErrors.transactionLast6}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>ငွေလွှဲပြေစာ ပုံ (Payment Slip Screenshot) *</Label>
            <ImageUploader
              folder="slips"
              maxFiles={1}
              maxDimension={1200}
              label="ပြေစာပုံ ရွေးတင်မည်"
              value={slipImageUrl ? [slipImageUrl] : []}
              onChange={(urls) => setSlipImageUrl(urls[0] ?? "")}
            />
            {fieldErrors.slipImageUrl && (
              <p className="text-xs text-destructive">
                {fieldErrors.slipImageUrl}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-4">
          <Button
            type="submit"
            disabled={
              isPending ||
              (selectedPlan.requiresProduct && products.length === 0)
            }
          >
            {isPending
              ? "တင်သွင်းနေသည်..."
              : `ပြေစာတင်မည် (${formatMMK(selectedPlan.priceMmk)})`}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
