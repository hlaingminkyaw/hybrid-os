import { Suspense } from "react";
import Link from "next/link";
import {
  BarChart3,
  Eye,
  MessageCircle,
  Phone,
  ShoppingBag,
  TrendingUp,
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
import { formatMMK } from "@/lib/format";
import { analyticsService } from "@/services/analytics.service";
import { requireRole } from "@/services/auth.service";

const DAY_OPTIONS = [7, 30, 90] as const;

async function SellerAnalyticsContent({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const [{ days: daysRaw }, session] = await Promise.all([
    searchParams,
    requireRole(["SELLER", "ADMIN"], "/seller/analytics"),
  ]);

  const parsedDays = Number.parseInt(daysRaw ?? "30", 10);
  const days = DAY_OPTIONS.includes(parsedDays as (typeof DAY_OPTIONS)[number])
    ? parsedDays
    : 30;

  const { shopId, data } = await analyticsService.getSellerAnalytics(
    session.user.id,
    days,
  );

  if (!shopId || !data) {
    return (
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle>ဆိုင် Profile အရင်ဖန်တီးပါ</CardTitle>
          <CardDescription>
            Analytics အချက်အလက်များ ကြည့်ရှုရန် သင့် Online Shop ကို အရင်ဖန်တီးပေးပါ။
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

  const totalChannelClicks = Math.max(1, data.totalDirectClicks);
  const channels = [
    {
      label: "Facebook Messenger",
      count: data.channelBreakdown.MESSENGER,
      pct: Math.round((data.channelBreakdown.MESSENGER / totalChannelClicks) * 100),
    },
    {
      label: "Viber",
      count: data.channelBreakdown.VIBER,
      pct: Math.round((data.channelBreakdown.VIBER / totalChannelClicks) * 100),
    },
    {
      label: "ဖုန်းခေါ်ဆိုမှု (Phone)",
      count: data.channelBreakdown.PHONE,
      pct: Math.round((data.channelBreakdown.PHONE / totalChannelClicks) * 100),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold">
            <BarChart3 className="size-6 text-primary" />
            <span>Seller Analytics</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            လွန်ခဲ့သော {data.days} ရက်အတွင်း ပစ္စည်းကြည့်ရှုမှု၊ Direct Contact Clicks နှင့် အော်ဒါရရှိမှုနှုန်း
          </p>
        </div>

        <div className="flex gap-1.5">
          {DAY_OPTIONS.map((d) => (
            <Link key={d} href={`/seller/analytics?days=${d}`}>
              <Badge
                variant={days === d ? "default" : "outline"}
                className="cursor-pointer px-3 py-1 text-xs"
              >
                {d} ရက်
              </Badge>
            </Link>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Eye className="size-4" /> ပစ္စည်းကြည့်ရှုမှု (Views)
            </CardDescription>
            <CardTitle className="text-2xl">{data.totalViews}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            လွန်ခဲ့သော {data.days} ရက်အတွင်း
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <MessageCircle className="size-4" /> Direct Contact Clicks
            </CardDescription>
            <CardTitle className="text-2xl">{data.totalDirectClicks}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Click Rate: {data.directClickRate}%
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShoppingBag className="size-4" /> Website အော်ဒါများ
            </CardDescription>
            <CardTitle className="text-2xl">{data.totalOrders}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            ခန့်မှန်းရောင်းရငွေ: {formatMMK(data.totalRevenueMmk)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <TrendingUp className="size-4" /> Order Conversion Rate
            </CardDescription>
            <CardTitle className="text-2xl text-primary">
              {data.orderConversionRate}%
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Orders ÷ Product Views
          </CardContent>
        </Card>
      </div>

      {/* Direct Contact Channel Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Phone className="size-4 text-primary" />
            <span>Direct Contact Channel အလိုက် နှိပ်မှုများ</span>
          </CardTitle>
          <CardDescription>
            ဝယ်သူများ အများဆုံး ဆက်သွယ်သည့် Channel များ (Messenger / Viber / Phone)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {channels.map((ch) => (
            <div key={ch.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium">{ch.label}</span>
                <span className="text-muted-foreground">
                  {ch.count} clicks ({data.totalDirectClicks > 0 ? ch.pct : 0}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${data.totalDirectClicks > 0 ? ch.pct : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Top Performing Products */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            ပစ္စည်းအလိုက် စွမ်းဆောင်ရည် (Top Products)
          </CardTitle>
          <CardDescription>
            ကြည့်ရှုမှု၊ တိုက်ရိုက်ဆက်သွယ်မှုနှင့် အော်ဒါအများဆုံး ပစ္စည်းများ
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.topProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              ပစ္စည်းမရှိသေးပါ။
            </p>
          ) : (
            <div className="divide-y">
              {data.topProducts.map((p) => {
                const conv =
                  p.views > 0
                    ? ((p.ordersCount / p.views) * 100).toFixed(1)
                    : "0.0";
                return (
                  <div
                    key={p.productId}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/products/${p.slug}`}
                        target="_blank"
                        className="truncate font-medium hover:underline"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {formatMMK(p.priceMmk)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="secondary">{p.views} views</Badge>
                      <Badge variant="outline">{p.directClicks} clicks</Badge>
                      <Badge>{p.ordersCount} orders</Badge>
                      <span className="font-medium text-muted-foreground">
                        {conv}% conv
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SellerAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-52" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-56 w-full" />
        </div>
      }
    >
      <SellerAnalyticsContent searchParams={searchParams} />
    </Suspense>
  );
}
