import { Suspense } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";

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
import { requireRole } from "@/services/auth.service";
import { orderService } from "@/services/order.service";
import { productService } from "@/services/product.service";
import { isDirectContactActive, shopService } from "@/services/shop.service";

async function SellerOverviewContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller");
  const shop = await shopService.getSellerShop(session.user.id);
  const directContactUnlocked = shop ? isDirectContactActive(shop) : false;
  const [productCount, pendingOrderCount] = shop
    ? await Promise.all([
        productService.countSellerProducts(shop.id),
        orderService.countSellerPendingOrders(shop.id),
      ])
    : [0, 0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">
            {shop ? shop.name : "ရောင်းသူ Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {shop ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {[shop.township, shop.region].filter(Boolean).join(", ") ||
                  "တည်နေရာ မဖြည့်ရသေးပါ"}
              </span>
            ) : (
              "သင့် Online Shop ၏ ပစ္စည်းများ၊ အော်ဒါများနှင့် Boost အစီအစဉ်များကို ဤနေရာမှ စီမံနိုင်ပါသည်။"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {shop?.isVerified && (
            <Badge className="gap-1">
              <CheckCircle2 className="size-3.5" /> Verified OS
            </Badge>
          )}
          {shop && (
            <Link href={`/shops/${shop.slug}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="size-4" />
                <span>ဆိုင်စာမျက်နှာ</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {!shop && (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">
              ပထမအဆင့် — သင့် Online Shop ကို ဖန်တီးပါ
            </CardTitle>
            <CardDescription>
              ပစ္စည်းများ မတင်မီ ဆိုင်အမည်၊ မြို့နယ်နှင့် ဆက်သွယ်ရန် အချက်အလက်များကို ဖြည့်သွင်းပေးပါ။
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/seller/shop">
              <Button>ဆိုင် Profile စတင်ဖြည့်မည်</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Store className="size-4" /> ဆိုင် Profile
            </CardDescription>
            <CardTitle className="truncate text-lg">
              {shop ? shop.name : "မဖြည့်ရသေးပါ"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/seller/shop">
              <Button variant="outline" size="sm" className="w-full">
                {shop ? "Profile ပြင်ဆင်မည်" : "ဆိုင်အချက်အလက် ဖြည့်မည်"}
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Package className="size-4" /> ပစ္စည်းစုစုပေါင်း
            </CardDescription>
            <CardTitle className="text-2xl">{productCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/seller/products">
              <Button variant="outline" size="sm" className="w-full">
                ပစ္စည်းများ စီမံမည်
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShoppingBag className="size-4" /> အော်ဒါအသစ်များ (Pending)
            </CardDescription>
            <CardTitle className="text-2xl">{pendingOrderCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/seller/orders">
              <Button variant="outline" size="sm" className="w-full">
                အော်ဒါများ ကြည့်မည်
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Sparkles className="size-4" /> Direct Contact / Boost
            </CardDescription>
            <CardTitle className="text-lg">
              {directContactUnlocked ? "Active Plan" : "Free Plan"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/seller/upgrade">
              <Button variant="outline" size="sm" className="w-full">
                {directContactUnlocked ? "Plan ကြည့် / Boost" : "Upgrade လုပ်မည်"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-52" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      }
    >
      <SellerOverviewContent />
    </Suspense>
  );
}
