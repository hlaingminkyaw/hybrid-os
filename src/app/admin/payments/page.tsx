import { Suspense } from "react";
import Link from "next/link";
import { CreditCard, ExternalLink, Store } from "lucide-react";

import { PaymentReviewActions } from "@/components/admin/payment-review-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import {
  MONETIZATION_PLANS,
  PAYMENT_SLIP_STATUS_META,
  PAYMENT_SLIP_STATUS_VALUES,
  PLATFORM_PAYMENT_ACCOUNTS,
  type PaymentSlipStatus,
} from "@/lib/monetization-config";
import { requireRole } from "@/services/auth.service";
import { monetizationService } from "@/services/monetization.service";

function parseStatus(raw?: string): PaymentSlipStatus | undefined {
  if (!raw) return "PENDING";
  if (raw === "ALL") return undefined;
  if ((PAYMENT_SLIP_STATUS_VALUES as readonly string[]).includes(raw)) {
    return raw as PaymentSlipStatus;
  }
  return "PENDING";
}

function formatMyanmarDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Yangon",
  }).format(date);
}

async function AdminPaymentsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ status }] = await Promise.all([
    searchParams,
    requireRole(["ADMIN"], "/admin/payments"),
  ]);

  const statusFilter = parseStatus(status);
  const slips = await monetizationService.listAdminSlips(statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          ငွေလွှဲပြေစာ စစ်ဆေးရန် (Payment Verification Queue)
        </h1>
        <p className="text-sm text-muted-foreground">
          KBZPay / WavePay / MMQR ငွေလွှဲပြေစာများကို စစ်ဆေးပြီး Approve လုပ်သည်နှင့် Direct Contact / Boost ကို အလိုအလျောက် ဖွင့်ပေးပါမည်။
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {PAYMENT_SLIP_STATUS_VALUES.map((st) => (
          <Link key={st} href={`/admin/payments?status=${st}`}>
            <Badge
              variant={statusFilter === st ? "default" : "outline"}
              className="cursor-pointer px-3 py-1.5 text-xs"
            >
              {PAYMENT_SLIP_STATUS_META[st].shortLabel}
            </Badge>
          </Link>
        ))}
        <Link href="/admin/payments?status=ALL">
          <Badge
            variant={!statusFilter ? "default" : "outline"}
            className="cursor-pointer px-3 py-1.5 text-xs"
          >
            အားလုံး
          </Badge>
        </Link>
      </div>

      {slips.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <CreditCard className="size-10 text-muted-foreground/60" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                စစ်ဆေးရန် ပြေစာ မရှိပါ
              </h2>
              <p className="text-sm text-muted-foreground">
                ရောင်းသူများ ငွေလွှဲပြေစာ တင်လာသည်နှင့် ဤနေရာတွင် ပေါ်လာပါမည်။
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {slips.map(({ slip, shop, ownerName, ownerEmail, product }) => {
            const plan = MONETIZATION_PLANS[slip.planType];
            const statusMeta = PAYMENT_SLIP_STATUS_META[slip.status];
            const method = PLATFORM_PAYMENT_ACCOUNTS[slip.paymentMethod];

            return (
              <Card key={slip.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  {/* Slip Preview */}
                  <a
                    href={slip.slipImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-3/4 w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slip.slipImageUrl}
                      alt={`Slip ${slip.transactionLast6}`}
                      className="size-full object-cover transition group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium shadow">
                      ပုံကြီးကြည့် <ExternalLink className="size-2.5" />
                    </span>
                  </a>

                  {/* Details & Actions */}
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-base font-semibold">
                            {plan.nameMm}
                          </span>
                          <Badge variant={statusMeta.variant}>
                            {statusMeta.label}
                          </Badge>
                        </div>
                        <span className="text-lg font-bold text-primary">
                          {formatMMK(slip.amountMmk)}
                        </span>
                      </div>

                      <div className="grid gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
                        <p className="flex items-center gap-1.5">
                          <Store className="size-3.5" />
                          <Link
                            href={`/shops/${shop.slug}`}
                            target="_blank"
                            className="font-medium text-foreground hover:underline"
                          >
                            {shop.name}
                          </Link>
                        </p>
                        <p>
                          Owner: {ownerName} ({ownerEmail})
                        </p>
                        <p>
                          Method:{" "}
                          <span className="font-medium text-foreground">
                            {method.label}
                          </span>
                        </p>
                        <p>
                          Transaction Last 6:{" "}
                          <span className="font-mono text-sm font-bold text-foreground">
                            {slip.transactionLast6}
                          </span>
                        </p>
                        {product && (
                          <p className="sm:col-span-2">
                            Boost ပစ္စည်း:{" "}
                            <Link
                              href={`/products/${product.slug}`}
                              target="_blank"
                              className="font-medium text-foreground hover:underline"
                            >
                              {product.title}
                            </Link>
                          </p>
                        )}
                        <p className="sm:col-span-2">
                          တင်သွင်းချိန်: {formatMyanmarDate(slip.createdAt)}
                        </p>
                      </div>

                      {slip.rejectionReason && (
                        <p className="rounded-md bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
                          ငြင်းပယ်ရသည့် အကြောင်းရင်း: {slip.rejectionReason}
                        </p>
                      )}
                    </div>

                    {slip.status === "PENDING" && (
                      <div className="border-t pt-3">
                        <PaymentReviewActions slipId={slip.id} />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      }
    >
      <AdminPaymentsContent searchParams={searchParams} />
    </Suspense>
  );
}
