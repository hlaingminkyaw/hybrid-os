import { Suspense } from "react";
import Link from "next/link";
import { ImageIcon, ShieldCheck } from "lucide-react";

import { ProductModerationActions } from "@/components/admin/product-moderation-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import { requireRole } from "@/services/auth.service";
import { moderationService } from "@/services/moderation.service";

async function AdminProductsContent() {
  await requireRole(["ADMIN"], "/admin/products");
  const items = await moderationService.listProducts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          ပစ္စည်းများ စစ်ဆေးရန် (Product Moderation)
        </h1>
        <p className="text-sm text-muted-foreground">
          Spam သို့မဟုတ် စည်းကမ်းမကိုက်ညီသော ပစ္စည်းများကို Marketplace မှ ချက်ချင်း ဖျောက်နိုင်ပါသည်။
        </p>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <ShieldCheck className="size-10 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">
              စစ်ဆေးရန် ပစ္စည်း မရှိသေးပါ။
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(({ product, shopName, shopSlug, shopIsBanned }) => (
            <Card key={product.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {product.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <ImageIcon className="size-5 text-muted-foreground/60" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        className="truncate font-heading text-sm font-semibold hover:underline sm:text-base"
                      >
                        {product.title}
                      </Link>
                      {product.isHidden && (
                        <Badge variant="destructive" className="text-[11px]">
                          Hidden
                        </Badge>
                      )}
                      {!product.isPublished && (
                        <Badge variant="outline" className="text-[11px]">
                          Draft
                        </Badge>
                      )}
                      {shopIsBanned && (
                        <Badge variant="destructive" className="text-[11px]">
                          Shop Banned
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm font-bold text-primary">
                      {formatMMK(product.priceMmk)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ဆိုင်:{" "}
                      <Link
                        href={`/shops/${shopSlug}`}
                        target="_blank"
                        className="hover:underline"
                      >
                        {shopName}
                      </Link>
                    </p>
                  </div>
                </div>

                <ProductModerationActions
                  productId={product.id}
                  productTitle={product.title}
                  isHidden={product.isHidden}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
