import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, ReceiptText, Sparkles } from "lucide-react";

import { UpgradeCheckoutForm } from "@/components/seller/upgrade-checkout-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import {
  MONETIZATION_PLANS,
  PAYMENT_SLIP_STATUS_META,
  PLATFORM_PAYMENT_ACCOUNTS,
} from "@/lib/monetization-config";
import { requireRole } from "@/services/auth.service";
import { isProductBoosted } from "@/services/marketplace.service";
import { monetizationService } from "@/services/monetization.service";
import { productService } from "@/services/product.service";
import { isDirectContactActive, shopService } from "@/services/shop.service";

function formatMyanmarDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Yangon",
  }).format(date);
}

async function SellerUpgradeContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/upgrade");
  const [shop, sellerProductsResult, slipsResult] = await Promise.all([
    shopService.getSellerShop(session.user.id),
    productService.listSellerProducts(session.user.id),
    monetizationService.listSellerSlips(session.user.id),
  ]);

  if (!shop) {
    return (
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle>ဆိုင် Profile အရင်ဖန်တီးပါ</CardTitle>
          <CardDescription>
            Direct Contact Plan သို့မဟုတ် Product Boost ဝယ်ယူရန် သင့်ဆိုင် Profile ကို အရင်ဖန်တီးပေးပါ။
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/seller/shop">
            <Button>ဆိုင် Profile ဖြည့်မည်</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const directActive = isDirectContactActive(shop);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">
            Upgrade &amp; Product Boost
          </h1>
          <p className="text-sm text-muted-foreground">
            Direct Contact ခလုတ်များ ဖွင့်ရန် သို့မဟုတ် ပစ္စည်းများကို ထိပ်ဆုံးတွင် Boost ပြသရန်
          </p>
        </div>

        <Badge variant={directActive ? "default" : "secondary"} className="gap-1.5 px-3 py-1">
          {directActive ? (
            <>
              <CheckCircle2 className="size-3.5" />
              <span>
                Direct Contact Active (until{" "}
                {formatMyanmarDate(shop.directContactUnlockedUntil!)})
              </span>
            </>
          ) : (
            <>
              <Sparkles className="size-3.5" />
              <span>Free Plan (Flow A)</span>
            </>
          )}
        </Badge>
      </div>

      <UpgradeCheckoutForm
        products={sellerProductsResult.products.map((p) => ({
          id: p.id,
          title: p.title,
          priceMmk: p.priceMmk,
          isBoosted: isProductBoosted(p.boostedUntil),
        }))}
      />

      {/* Payment Slip Submission History */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
          <ReceiptText className="size-4 text-primary" />
          <span>တင်သွင်းထားသော ငွေလွှဲပြေစာများ ({slipsResult.slips.length})</span>
        </h2>

        {slipsResult.slips.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              ငွေလွှဲပြေစာ မတင်သွင်းရသေးပါ။
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {slipsResult.slips.map(({ slip, productTitle }) => {
              const plan = MONETIZATION_PLANS[slip.planType];
              const statusMeta = PAYMENT_SLIP_STATUS_META[slip.status];
              const method = PLATFORM_PAYMENT_ACCOUNTS[slip.paymentMethod];
              return (
                <Card key={slip.id}>
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-semibold">
                          {plan.nameMm}
                        </span>
                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      </div>
                      {productTitle && (
                        <p className="text-xs text-muted-foreground">
                          ပစ္စည်း: {productTitle}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {method.label} · Last 6:{" "}
                        <span className="font-mono font-medium text-foreground">
                          {slip.transactionLast6}
                        </span>{" "}
                        · {formatMyanmarDate(slip.createdAt)}
                      </p>
                      {slip.rejectionReason && (
                        <p className="text-xs text-destructive">
                          ငြင်းပယ်ရသည့် အကြောင်းရင်း: {slip.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span className="font-bold text-primary">
                        {formatMMK(slip.amountMmk)}
                      </span>
                      <a
                        href={slip.slipImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <span>ပြေစာကြည့်ရန်</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function SellerUpgradePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      }
    >
      <SellerUpgradeContent />
    </Suspense>
  );
}
