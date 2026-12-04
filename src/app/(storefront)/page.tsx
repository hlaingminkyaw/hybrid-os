import { Suspense } from "react";
import Link from "next/link";
import { PackageSearch, Sparkles, Store } from "lucide-react";

import { MarketplaceFilters } from "@/components/storefront/marketplace-filters";
import { PaginationControls } from "@/components/storefront/pagination-controls";
import { ProductCard } from "@/components/storefront/product-card";
import { SmartSearchBar } from "@/components/storefront/smart-search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMMK } from "@/lib/format";
import {
  isProductBoosted,
  marketplaceService,
  type MarketplaceSearchParams,
} from "@/services/marketplace.service";

async function MarketplaceHomeContent({
  searchParams,
}: {
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  const params = await searchParams;
  const smartQuery = params.smart?.trim() ?? "";

  const [categories, smartResult, listing] = await Promise.all([
    marketplaceService.listCategories(),
    smartQuery ? marketplaceService.smartSearchMarketplace(smartQuery) : Promise.resolve(null),
    smartQuery ? Promise.resolve(null) : marketplaceService.browseMarketplace(params),
  ]);

  const displayItems = smartResult ? smartResult.items : (listing?.items ?? []);
  const displayTotal = smartResult ? smartResult.items.length : (listing?.total ?? 0);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:py-8">
      {/* Compact Hero */}
      <section className="rounded-2xl border bg-linear-to-br from-primary/10 via-background to-muted/40 p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-[11px]">
                Myanmar Hybrid Marketplace
              </Badge>
              <Badge variant="outline" className="text-[11px]">
                Verified OS · MMK
              </Badge>
            </div>
            <h1 className="font-heading text-lg leading-snug font-bold tracking-tight sm:text-2xl">
              မြန်မာ OS ဆိုင်ကောင်းများ — စိတ်ချလက်ချ ရှာဝယ်ပါ
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Website မှ တိုက်ရိုက်မှာယူနိုင်သလို Verified ဆိုင်များနှင့် Messenger /
              Viber မှလည်း တန်းဆက်သွယ်နိုင်ပါသည်။
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/register">
              <Button size="sm" className="sm:h-9 sm:px-4">
                <Store className="size-4" />
                <span>ဆိုင်ဖွင့်ရောင်းမည်</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* AI Burmese Smart Search (T-6.1) */}
      <SmartSearchBar initialQuery={smartQuery} />

      {/* Categories Strip */}
      <section id="categories" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold sm:text-lg">
            အမျိုးအစားများ (Categories)
          </h2>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link href="/">
            <Badge
              variant={!listing?.activeCategory && !smartQuery ? "default" : "outline"}
              className="cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap"
            >
              အားလုံး
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/categories/${cat.slug}`}>
              <Badge
                variant={
                  listing?.activeCategory?.id === cat.id ? "default" : "outline"
                }
                className="cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap hover:bg-accent"
              >
                {cat.nameMm}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      {/* Search & MMK Price Filters */}
      {!smartQuery && (
        <MarketplaceFilters
          basePath="/"
          initialQ={params.q}
          initialMin={params.min}
          initialMax={params.max}
          initialSort={params.sort}
          preserveCategory={params.category}
        />
      )}

      {/* Product Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex flex-wrap items-center gap-2 font-heading text-base font-semibold sm:text-lg">
            {smartResult ? (
              <>
                <Sparkles className="size-4 text-primary" />
                <span>
                  AI Smart Search: &ldquo;{smartResult.parsed.originalQuery}&rdquo; ({displayTotal})
                </span>
              </>
            ) : listing?.appliedFilters.q ? (
              `"${listing.appliedFilters.q}" ရှာဖွေမှုရလဒ် (${displayTotal})`
            ) : (
              `ပစ္စည်းများ (${displayTotal})`
            )}
          </h2>

          {smartResult && (
            <div className="flex flex-wrap items-center gap-1.5">
              {smartResult.parsed.maxPriceMmk !== undefined && (
                <Badge variant="secondary" className="text-xs">
                  {formatMMK(smartResult.parsed.maxPriceMmk)} အောက်
                </Badge>
              )}
              {smartResult.parsed.minPriceMmk !== undefined && (
                <Badge variant="secondary" className="text-xs">
                  {formatMMK(smartResult.parsed.minPriceMmk)} အထက်
                </Badge>
              )}
              {smartResult.usedVector && (
                <Badge variant="outline" className="text-xs">
                  pgvector AI Match
                </Badge>
              )}
            </div>
          )}
        </div>

        {displayItems.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <PackageSearch className="size-10 text-muted-foreground/60" />
              <div className="space-y-1">
                <h3 className="font-heading text-lg font-semibold">
                  ကိုက်ညီသော ပစ္စည်း မတွေ့ပါ
                </h3>
                <p className="text-sm text-muted-foreground">
                  {smartQuery ||
                  listing?.appliedFilters.q ||
                  listing?.appliedFilters.minPriceMmk ||
                  listing?.appliedFilters.maxPriceMmk
                    ? "အခြား စကားလုံး သို့မဟုတ် ဈေးနှုန်းအပိုင်းအခြားဖြင့် ထပ်မံရှာဖွေကြည့်ပါ။"
                    : "လက်ရှိတွင် ပစ္စည်းမတင်ရသေးပါ။ သင့် Online Shop ၏ ပထမဆုံး ပစ္စည်းကို ယခုပဲ တင်လိုက်ပါ။"}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/">
                  <Button variant="outline" size="sm">
                    Filter ရှင်းမည်
                  </Button>
                </Link>
                <Link href="/seller/products/new">
                  <Button size="sm">ပစ္စည်းစတင်တင်မည်</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {displayItems.map(({ product, shop, category }) => (
              <ProductCard
                key={product.id}
                item={{
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  priceMmk: product.priceMmk,
                  stockStatus: product.stockStatus,
                  coverImage: product.images[0] ?? null,
                  isBoosted: isProductBoosted(product.boostedUntil),
                  shop: {
                    name: shop.name,
                    slug: shop.slug,
                    township: shop.township,
                    isVerified: shop.isVerified,
                  },
                  categoryNameMm: category?.nameMm ?? null,
                }}
              />
            ))}
          </div>
        )}

        {listing && (
          <PaginationControls
            basePath="/"
            page={listing.page}
            totalPages={listing.totalPages}
            searchParams={{
              q: params.q,
              category: params.category,
              min: params.min,
              max: params.max,
              sort: params.sort,
            }}
          />
        )}
      </section>
    </main>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
      }
    >
      <MarketplaceHomeContent searchParams={searchParams} />
    </Suspense>
  );
}
