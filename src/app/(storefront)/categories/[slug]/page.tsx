import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PackageSearch } from "lucide-react";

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

async function CategoryBrowseContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [category, categories] = await Promise.all([
    marketplaceService.getCategoryBySlug(slug),
    marketplaceService.listCategories(),
  ]);

  if (!category) {
    notFound();
  }

  const listing = await marketplaceService.browseMarketplace({
    ...query,
    category: category.slug,
  });

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
      <div className="space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>ပင်မစာမျက်နှာသို့</span>
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-heading text-2xl font-bold">
              {category.nameMm}
            </h1>
            <p className="text-sm text-muted-foreground">
              {category.nameEn} · ပစ္စည်း {listing.total} ခု
            </p>
          </div>
        </div>
      </div>

      {/* Category Switcher */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link href="/">
          <Badge
            variant="outline"
            className="cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap"
          >
            အားလုံး
          </Badge>
        </Link>
        {categories.map((cat) => (
          <Link key={cat.id} href={`/categories/${cat.slug}`}>
            <Badge
              variant={cat.id === category.id ? "default" : "outline"}
              className="cursor-pointer px-3 py-1.5 text-xs whitespace-nowrap"
            >
              {cat.nameMm}
            </Badge>
          </Link>
        ))}
      </div>

      <MarketplaceFilters
        basePath={`/categories/${category.slug}`}
        initialQ={query.q}
        initialMin={query.min}
        initialMax={query.max}
        initialSort={query.sort}
      />

      {listing.items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <PackageSearch className="size-10 text-muted-foreground/60" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                ဤအမျိုးအစားတွင် ပစ္စည်းမတွေ့ပါ
              </h2>
              <p className="text-sm text-muted-foreground">
                အခြားအမျိုးအစားများကို ကြည့်ရှုနိုင်ပါသည်။
              </p>
            </div>
            <Link href="/">
              <Button variant="outline" size="sm">
                ပစ္စည်းအားလုံး ကြည့်မည်
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {listing.items.map(({ product, shop, category: itemCat }) => (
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
                categoryNameMm: itemCat?.nameMm ?? null,
              }}
            />
          ))}
        </div>
      )}

      <PaginationControls
        basePath={`/categories/${category.slug}`}
        page={listing.page}
        totalPages={listing.totalPages}
        searchParams={{
          q: query.q,
          min: query.min,
          max: query.max,
          sort: query.sort,
        }}
      />
    </main>
  );
}

export default function CategoryBrowsePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
      }
    >
      <CategoryBrowseContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
