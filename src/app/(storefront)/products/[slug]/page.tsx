import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  MapPin,
  Sparkles,
  Store,
} from "lucide-react";

import { ProductActionButtons } from "@/components/storefront/product-action-buttons";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductFaqAssistant } from "@/components/storefront/product-faq-assistant";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductViewTracker } from "@/components/storefront/product-view-tracker";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import {
  HYBRID_MODE_META,
  STOCK_STATUS_LABELS,
} from "@/lib/product-constants";
import {
  isProductBoosted,
  marketplaceService,
} from "@/services/marketplace.service";

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await marketplaceService.getProductDetailBySlug(slug);

  if (!detail) {
    notFound();
  }

  const {
    product,
    shop,
    category,
    isBoosted,
    canDirectContact,
    canOrderInPlatform,
    relatedProducts,
  } = detail;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:py-8">
      <ProductViewTracker productSlug={product.slug} />
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          ပင်မစာမျက်နှာ
        </Link>
        {category && (
          <>
            <ChevronRight className="size-3.5" />
            <Link
              href={`/categories/${category.slug}`}
              className="hover:text-foreground"
            >
              {category.nameMm}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5" />
        <span className="truncate font-medium text-foreground">
          {product.title}
        </span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        {/* Right: Info, Hybrid Actions & Shop Card */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {isBoosted && (
                <Badge className="gap-1">
                  <Sparkles className="size-3" /> Featured
                </Badge>
              )}
              <Badge
                variant={
                  product.stockStatus === "OUT_OF_STOCK"
                    ? "destructive"
                    : "secondary"
                }
              >
                {STOCK_STATUS_LABELS[product.stockStatus]}
              </Badge>
              <Badge variant="outline">
                {HYBRID_MODE_META[product.hybridMode].shortLabel}
              </Badge>
            </div>

            <h1 className="font-heading text-2xl font-bold leading-snug sm:text-3xl">
              {product.title}
            </h1>

            <p className="text-2xl font-bold text-primary sm:text-3xl">
              {formatMMK(product.priceMmk)}
            </p>
          </div>

          <Separator />

          {/* Dynamic Hybrid Mode Action Buttons */}
          <ProductActionButtons
            productSlug={product.slug}
            productTitle={product.title}
            priceMmk={product.priceMmk}
            shopName={shop.name}
            stockStatus={product.stockStatus}
            canOrderInPlatform={canOrderInPlatform}
            canDirectContact={canDirectContact}
            messengerUrl={shop.messengerUrl}
            viberPhone={shop.viberPhone}
            phone={shop.phone}
          />

          {/* Shop Card */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="size-12 border">
                  {shop.logoUrl ? (
                    <AvatarImage src={shop.logoUrl} alt={shop.name} />
                  ) : null}
                  <AvatarFallback className="font-semibold">
                    {shop.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/shops/${shop.slug}`}
                      className="truncate font-heading text-base font-semibold hover:underline"
                    >
                      {shop.name}
                    </Link>
                    {shop.isVerified && (
                      <Badge className="gap-1 text-[10px]">
                        <CheckCircle2 className="size-3" /> Verified OS
                      </Badge>
                    )}
                  </div>
                  {(shop.township || shop.region) && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>
                        {[shop.township, shop.region].filter(Boolean).join(", ")}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <Link href={`/shops/${shop.slug}`}>
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  <Store className="size-4" />
                  <span>ဆိုင်ကြည့်မည်</span>
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Description & Tags */}
          <div className="space-y-3">
            <h2 className="font-heading text-base font-semibold">
              ပစ္စည်းအသေးစိတ်
            </h2>
            {product.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                အသေးစိတ် ဖော်ပြချက် မထည့်ထားပါ။
              </p>
            )}

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/?q=${encodeURIComponent(tag)}`}
                  >
                    <Badge
                      variant="secondary"
                      className="cursor-pointer text-xs hover:bg-accent"
                    >
                      #{tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* AI Auto-Reply / FAQ Assistant (T-6.2) */}
          <ProductFaqAssistant productSlug={product.slug} shopName={shop.name} />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4 border-t pt-8">
          <h2 className="font-heading text-lg font-semibold">
            ဆက်စပ်ပစ္စည်းများ
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {relatedProducts.map(({ product: rel, shop: relShop, category: relCat }) => (
              <ProductCard
                key={rel.id}
                item={{
                  id: rel.id,
                  slug: rel.slug,
                  title: rel.title,
                  priceMmk: rel.priceMmk,
                  stockStatus: rel.stockStatus,
                  coverImage: rel.images[0] ?? null,
                  isBoosted: isProductBoosted(rel.boostedUntil),
                  shop: {
                    name: relShop.name,
                    slug: relShop.slug,
                    township: relShop.township,
                    isVerified: relShop.isVerified,
                  },
                  categoryNameMm: relCat?.nameMm ?? null,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
          <Skeleton className="h-5 w-48" />
          <div className="grid gap-8 lg:grid-cols-12">
            <Skeleton className="aspect-square w-full lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </main>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
