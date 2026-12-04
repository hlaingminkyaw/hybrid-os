import { Suspense } from "react";
import Link from "next/link";
import { PackageSearch, Store } from "lucide-react";

import { MarketplaceFilters } from "@/components/storefront/marketplace-filters";
import { PaginationControls } from "@/components/storefront/pagination-controls";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
  const [categories, listing] = await Promise.all([
    marketplaceService.listCategories(),
    marketplaceService.browseMarketplace(params),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:py-8">
      {/* Compact Hero */}
      <section className="rounded-2xl border bg-linear-to-br from-primary/10 via-background to-muted/40 p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <Badge variant="secondary">Myanmar Hybrid Marketplace</Badge>
            <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              မြန်မာ Online Shop များကို တစ်နေရာတည်းမှာ ရှာဖွေဝယ်ယူပါ
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              ကျပ်ငွေ (MMK) ဈေးနှုန်းတိကျစွာဖြင့် Website မှတဆင့် မှာယူနိုင်သလို
              Verified OS ဆိုင်များနှင့်လည်း တိုက်ရိုက်ဆက်သွယ်နိုင်ပါသည်။
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/register">
              <Button>
                <Store className="size-4" />
                <span>ဆိုင်ဖွင့်ရောင်းမည်</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
              variant={!listing.activeCategory ? "default" : "outline"}
              className="cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap"
            >
              အားလုံး
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/categories/${cat.slug}`}>
              <Badge
                variant={
                  listing.activeCategory?.id === cat.id ? "default" : "outline"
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
      <MarketplaceFilters
        basePath="/"
        initialQ={params.q}
        initialMin={params.min}
        initialMax={params.max}
        initialSort={params.sort}
        preserveCategory={params.category}
      />

      {/* Product Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold sm:text-lg">
            {listing.appliedFilters.q
              ? `"${listing.appliedFilters.q}" ရှာဖွေမှုရလဒ် (${listing.total})`
              : `ပစ္စည်းများ (${listing.total})`}
          </h2>
        </div>

        {listing.items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <PackageSearch className="size-10 text-muted-foreground/60" />
              <div className="space-y-1">
                <h3 className="font-heading text-lg font-semibold">
                  ကိုက်ညီသော ပစ္စည်း မတွေ့ပါ
                </h3>
                <p className="text-sm text-muted-foreground">
                  {listing.appliedFilters.q ||
                  listing.appliedFilters.minPriceMmk ||
                  listing.appliedFilters.maxPriceMmk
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
            {listing.items.map(({ product, shop, category }) => (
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
