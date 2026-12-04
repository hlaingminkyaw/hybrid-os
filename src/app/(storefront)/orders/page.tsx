import { Suspense } from "react";
import Link from "next/link";
import { ImageIcon, MapPin, Package, Store } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import { ORDER_STATUS_META, type OrderStatus } from "@/lib/order-constants";
import { requireAuth } from "@/services/auth.service";
import { orderService } from "@/services/order.service";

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

const PROGRESS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "PENDING", label: "အော်ဒါတင်ပြီး" },
  { key: "CONFIRMED", label: "ဆိုင်မှ အတည်ပြုပြီး" },
  { key: "DELIVERED", label: "ပို့ဆောင်ပြီး" },
];

function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <p className="text-xs text-destructive">
        ဤအော်ဒါကို ပယ်ဖျက်ထားပါသည်။
      </p>
    );
  }

  const activeIdx =
    status === "DELIVERED" ? 2 : status === "CONFIRMED" ? 1 : 0;

  return (
    <div className="grid grid-cols-3 gap-2 pt-1">
      {PROGRESS_STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div key={step.key} className="space-y-1">
            <div
              className={`h-1.5 w-full rounded-full ${
                done ? "bg-primary" : "bg-muted"
              }`}
            />
            <p
              className={`text-[11px] ${
                done
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

async function BuyerOrdersContent() {
  const session = await requireAuth("/orders");
  const orders = await orderService.listBuyerOrders(session.user.id);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:py-8">
      <div>
        <h1 className="font-heading text-2xl font-bold">ကျွန်ုပ်၏ အော်ဒါများ</h1>
        <p className="text-sm text-muted-foreground">
          သင်မှာယူထားသော ပစ္စည်းများနှင့် ပို့ဆောင်မှုအခြေအနေများကို ခြေရာခံကြည့်ရှုနိုင်ပါသည်။
        </p>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <Package className="size-10 text-muted-foreground/60" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                မှာယူထားသော အော်ဒါ မရှိသေးပါ
              </h2>
              <p className="text-sm text-muted-foreground">
                Marketplace ထဲရှိ ပစ္စည်းများကို ကြည့်ရှုပြီး အော်ဒါတင်နိုင်ပါသည်။
              </p>
            </div>
            <Link href="/">
              <Button size="sm">ပစ္စည်းများ ကြည့်ရှုမည်</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map(
            ({ order, shopName, shopSlug, productSlug, productImage }) => {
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

                          <Link
                            href={`/shops/${shopSlug}`}
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <Store className="size-3.5" />
                            <span>{shopName}</span>
                          </Link>

                          <p className="text-xs text-muted-foreground">
                            {formatMMK(order.unitPriceMmk)} × {order.quantity} ခု
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1 text-left sm:text-right">
                        <p className="text-base font-bold text-primary">
                          {formatMMK(order.totalPriceMmk)}
                        </p>
                        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3.5" />
                          <span>{order.deliveryTownship}</span>
                        </p>
                      </div>
                    </div>

                    {order.note && (
                      <p className="rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                        မှတ်ချက်: {order.note}
                      </p>
                    )}

                    <OrderProgress status={order.status} />
                  </CardContent>
                </Card>
              );
            },
          )}
        </div>
      )}
    </main>
  );
}

export default function BuyerOrdersPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </main>
      }
    >
      <BuyerOrdersContent />
    </Suspense>
  );
}
