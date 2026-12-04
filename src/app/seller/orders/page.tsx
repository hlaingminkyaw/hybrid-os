import { Suspense } from "react";
import Link from "next/link";
import { ImageIcon, MapPin, Phone, ShoppingBag, User } from "lucide-react";

import { OrderStatusActions } from "@/components/seller/order-status-actions";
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
  ORDER_STATUS_META,
  ORDER_STATUS_VALUES,
  type OrderStatus,
} from "@/lib/order-constants";
import { requireRole } from "@/services/auth.service";
import { orderService } from "@/services/order.service";

function parseStatusFilter(raw?: string): OrderStatus | undefined {
  if (raw && (ORDER_STATUS_VALUES as readonly string[]).includes(raw)) {
    return raw as OrderStatus;
  }
  return undefined;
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

async function SellerOrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ status }, session] = await Promise.all([
    searchParams,
    requireRole(["SELLER", "ADMIN"], "/seller/orders"),
  ]);

  const statusFilter = parseStatusFilter(status);
  const { shopId, orders } = await orderService.listSellerOrders(
    session.user.id,
    statusFilter,
  );

  if (!shopId) {
    return (
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle>ဆိုင် Profile အရင်ဖန်တီးပါ</CardTitle>
          <CardDescription>
            အော်ဒါများ လက်ခံစီမံရန် သင့် Online Shop Profile ကို အရင်ဖန်တီးပေးပါ။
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">အော်ဒါများ စီမံရန်</h1>
        <p className="text-sm text-muted-foreground">
          ဝယ်သူများ တင်ထားသော အော်ဒါများကို အတည်ပြုခြင်းနှင့် ပို့ဆောင်မှုအခြေအနေ ပြောင်းလဲခြင်း
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <Link href="/seller/orders">
          <Badge
            variant={!statusFilter ? "default" : "outline"}
            className="cursor-pointer px-3 py-1.5 text-xs"
          >
            အားလုံး
          </Badge>
        </Link>
        {ORDER_STATUS_VALUES.map((st) => (
          <Link key={st} href={`/seller/orders?status=${st}`}>
            <Badge
              variant={statusFilter === st ? "default" : "outline"}
              className="cursor-pointer px-3 py-1.5 text-xs"
            >
              {ORDER_STATUS_META[st].shortLabel}
            </Badge>
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <ShoppingBag className="size-10 text-muted-foreground/60" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                အော်ဒါ မရှိသေးပါ
              </h2>
              <p className="text-sm text-muted-foreground">
                {statusFilter
                  ? `"${ORDER_STATUS_META[statusFilter].shortLabel}" အခြေအနေရှိ အော်ဒါ မတွေ့ပါ။`
                  : "ဝယ်သူများ အော်ဒါတင်လာသည်နှင့် ဤနေရာတွင် ပေါ်လာပါမည်။"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map(({ order, productSlug, productImage }) => {
            const statusMeta = ORDER_STATUS_META[order.status];
            return (
              <Card key={order.id}>
                <CardContent className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">
                        {order.orderCode}
                      </span>
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatMyanmarDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                        {productImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={productImage}
                            alt={order.productTitle}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <ImageIcon className="size-5 text-muted-foreground/60" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        {productSlug ? (
                          <Link
                            href={`/products/${productSlug}`}
                            className="font-heading text-sm font-semibold hover:underline sm:text-base"
                          >
                            {order.productTitle}
                          </Link>
                        ) : (
                          <p className="font-heading text-sm font-semibold sm:text-base">
                            {order.productTitle}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {formatMMK(order.unitPriceMmk)} × {order.quantity} ခု
                        </p>
                        <p className="text-base font-bold text-primary">
                          စုစုပေါင်း — {formatMMK(order.totalPriceMmk)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 rounded-lg bg-muted/40 p-3 text-xs sm:min-w-60">
                      <p className="flex items-center gap-1.5 font-medium text-foreground">
                        <User className="size-3.5 text-muted-foreground" />
                        <span>{order.customerName}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="size-3.5 text-muted-foreground" />
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {order.customerPhone}
                        </a>
                      </p>
                      <p className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" />
                        <span>{order.deliveryTownship}</span>
                      </p>
                      {order.note && (
                        <p className="border-t pt-1.5 text-muted-foreground">
                          မှတ်ချက်: {order.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <OrderStatusActions
                      orderId={order.id}
                      currentStatus={order.status}
                    />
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

export default function SellerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <SellerOrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
