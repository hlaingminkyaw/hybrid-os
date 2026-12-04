import Link from "next/link";
import { CheckCircle2, ImageIcon, MapPin, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMMK } from "@/lib/format";
import { STOCK_STATUS_LABELS, type StockStatus } from "@/lib/product-constants";

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  priceMmk: number;
  stockStatus: StockStatus;
  coverImage: string | null;
  isBoosted: boolean;
  shop: {
    name: string;
    slug: string;
    township: string | null;
    isVerified: boolean;
  };
  categoryNameMm: string | null;
}

export function ProductCard({ item }: { item: ProductCardData }) {
  return (
    <Link href={`/products/${item.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition duration-150 group-hover:border-primary/50 group-hover:shadow-sm">
        <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-muted">
          {item.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.coverImage}
              alt={item.title}
              className="size-full object-cover transition duration-200 group-hover:scale-[1.03]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <ImageIcon className="size-9 text-muted-foreground/50" />
          )}

          {item.isBoosted && (
            <Badge className="absolute top-2 left-2 gap-1 shadow-xs">
              <Sparkles className="size-3" />
              <span>Featured</span>
            </Badge>
          )}

          {item.stockStatus === "OUT_OF_STOCK" && (
            <Badge
              variant="destructive"
              className="absolute top-2 right-2 text-[11px]"
            >
              ကုန်ပြီ
            </Badge>
          )}
        </div>

        <CardHeader className="flex-1 space-y-1 p-3.5 pb-2">
          <CardTitle className="line-clamp-2 text-sm leading-snug font-semibold sm:text-base">
            {item.title}
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="truncate font-medium text-foreground/80">
              {item.shop.name}
            </span>
            {item.shop.isVerified && (
              <CheckCircle2
                className="size-3.5 shrink-0 text-primary"
                aria-label="Verified OS"
              />
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-2 p-3.5 pt-0">
          <p className="text-base font-bold text-primary sm:text-lg">
            {formatMMK(item.priceMmk)}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted-foreground">
            {item.shop.township ? (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{item.shop.township}</span>
              </span>
            ) : (
              <span />
            )}
            <Badge variant="secondary" className="text-[10px]">
              {STOCK_STATUS_LABELS[item.stockStatus].split(" ")[0]}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
