import { Suspense } from "react";
import Link from "next/link";
import { CreditCard, ShieldCheck, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";
import { moderationService } from "@/services/moderation.service";
import { monetizationService } from "@/services/monetization.service";

async function AdminOverviewContent() {
  await requireRole(["ADMIN"], "/admin");
  const [pendingSlipsCount, counts] = await Promise.all([
    monetizationService.countPendingSlips(),
    moderationService.getModerationCounts(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-muted-foreground">
          KBZPay / WavePay / MMQR ငွေလွှဲပြေစာ အတည်ပြုခြင်းနှင့် ဆိုင်စစ်ဆေးမှုများကို ဤနေရာမှ စီမံနိုင်ပါသည်။
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <CreditCard className="size-4" /> စစ်ဆေးရန် ငွေလွှဲပြေစာများ
            </CardDescription>
            <CardTitle className="text-2xl">{pendingSlipsCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/payments">
              <Button variant="outline" size="sm" className="w-full">
                ပြေစာများ စစ်ဆေးမည်
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Store className="size-4" /> Online Shops (Verified: {counts.verifiedShops})
            </CardDescription>
            <CardTitle className="text-2xl">{counts.totalShops}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/shops">
              <Button variant="outline" size="sm" className="w-full">
                ဆိုင်များ &amp; Verified OS
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShieldCheck className="size-4" /> Hidden / Spam ပစ္စည်းများ
            </CardDescription>
            <CardTitle className="text-2xl">{counts.hiddenProducts}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/products">
              <Button variant="outline" size="sm" className="w-full">
                ပစ္စည်းများ စစ်ဆေးမည်
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-44" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
