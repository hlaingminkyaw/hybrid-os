import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { isDirectContactActive, shopService } from "@/services/shop.service";

async function PublicShopContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shop = await shopService.getPublicShopBySlug(slug);

  if (!shop) {
    notFound();
  }

  const canShowDirectContact = isDirectContactActive(shop);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="size-16 border">
              {shop.logoUrl ? (
                <AvatarImage src={shop.logoUrl} alt={shop.name} />
              ) : null}
              <AvatarFallback className="text-lg font-semibold">
                {shop.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-2xl">{shop.name}</CardTitle>
                {shop.isVerified && (
                  <Badge className="gap-1">
                    <CheckCircle2 className="size-3.5" /> Verified OS
                  </Badge>
                )}
              </div>

              {(shop.township || shop.region) && (
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  <span>
                    {[shop.township, shop.region].filter(Boolean).join(", ")}
                  </span>
                </CardDescription>
              )}

              {shop.bio && (
                <p className="pt-1 text-sm text-muted-foreground">{shop.bio}</p>
              )}
            </div>
          </div>

          {/* Direct contact links only shown when seller's Monthly Plan is active */}
          {canShowDirectContact && (
            <div className="flex flex-wrap gap-2">
              {shop.messengerUrl && (
                <a
                  href={shop.messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="outline">
                    <MessageCircle className="size-4" />
                    <span>Messenger</span>
                  </Button>
                </a>
              )}
              {shop.viberPhone && (
                <a href={`viber://chat?number=${encodeURIComponent(shop.viberPhone)}`}>
                  <Button size="sm" variant="outline">
                    <MessageCircle className="size-4" />
                    <span>Viber</span>
                  </Button>
                </a>
              )}
              {shop.phone && (
                <a href={`tel:${shop.phone}`}>
                  <Button size="sm">
                    <Phone className="size-4" />
                    <span>ဖုန်းခေါ်မည်</span>
                  </Button>
                </a>
              )}
            </div>
          )}
        </CardHeader>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <Store className="size-10 text-muted-foreground/60" />
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-semibold">
              ပစ္စည်းများ မတင်ရသေးပါ
            </h2>
            <p className="text-sm text-muted-foreground">
              ဤဆိုင်၏ ပစ္စည်းစာရင်းများကို T-2.3 ပြီးစီးသည်နှင့် ဤနေရာတွင် ဖော်ပြပေးပါမည်။
            </p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm">
              Marketplace သို့ ပြန်သွားမည်
            </Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default function PublicShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-56 w-full" />
        </main>
      }
    >
      <PublicShopContent params={params} />
    </Suspense>
  );
}
