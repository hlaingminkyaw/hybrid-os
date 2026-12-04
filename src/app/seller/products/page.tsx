import { Suspense } from "react";
import Link from "next/link";
import { ImageIcon, Package, Pencil, Plus } from "lucide-react";

import { DeleteProductButton } from "@/components/seller/delete-product-button";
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
  HYBRID_MODE_META,
  STOCK_STATUS_LABELS,
} from "@/lib/product-constants";
import { requireRole } from "@/services/auth.service";
import { productService } from "@/services/product.service";

async function SellerProductsContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/products");
  const { shopId, products } = await productService.listSellerProducts(
    session.user.id,
  );

  if (!shopId) {
    return (
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle>ဆိုင် Profile အရင်ဖန်တီးပါ</CardTitle>
          <CardDescription>
            ပစ္စည်းများ မတင်မီ သင့် Online Shop ၏ အမည်နှင့် တည်နေရာကို ဖြည့်သွင်းရန် လိုအပ်ပါသည်။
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">ပစ္စည်းများ</h1>
          <p className="text-sm text-muted-foreground">
            စုစုပေါင်း ပစ္စည်း {products.length} ခု
          </p>
        </div>

        <Link href="/seller/products/new">
          <Button>
            <Plus className="size-4" />
            <span>ပစ္စည်းအသစ်တင်မည်</span>
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <Package className="size-10 text-muted-foreground/60" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                ပစ္စည်း မတင်ရသေးပါ
              </h2>
              <p className="text-sm text-muted-foreground">
                သင့်ပထမဆုံး ပစ္စည်းကို ယခုပဲ စတင်တင်နိုင်ပါသည်။
              </p>
            </div>
            <Link href="/seller/products/new">
              <Button>
                <Plus className="size-4" />
                <span>ပစ္စည်းအသစ်တင်မည်</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {products.map((item) => {
            const cover = item.images[0];
            return (
              <Card key={item.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover}
                          alt={item.title}
                          className="size-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <ImageIcon className="size-6 text-muted-foreground/60" />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-heading text-base font-semibold">
                          {item.title}
                        </h2>
                        {!item.isPublished && (
                          <Badge variant="outline">Draft</Badge>
                        )}
                        {item.isHidden && (
                          <Badge variant="destructive">Hidden by Admin</Badge>
                        )}
                      </div>

                      <p className="text-base font-bold text-primary">
                        {formatMMK(item.priceMmk)}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="text-[11px]">
                          {STOCK_STATUS_LABELS[item.stockStatus]}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {HYBRID_MODE_META[item.hybridMode].shortLabel}
                        </Badge>
                        {item.categoryNameMm && (
                          <Badge variant="outline" className="text-[11px]">
                            {item.categoryNameMm}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end lg:flex-row">
                    <Link href={`/seller/products/${item.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Pencil className="size-3.5" />
                        <span>ပြင်မည်</span>
                      </Button>
                    </Link>
                    <DeleteProductButton
                      productId={item.id}
                      productTitle={item.title}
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

export default function SellerProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      }
    >
      <SellerProductsContent />
    </Suspense>
  );
}
