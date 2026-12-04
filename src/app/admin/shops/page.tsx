import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Store } from "lucide-react";

import { ShopModerationActions } from "@/components/admin/shop-moderation-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";
import { moderationService } from "@/services/moderation.service";
import { isDirectContactActive } from "@/services/shop.service";

async function AdminShopsContent() {
  await requireRole(["ADMIN"], "/admin/shops");
  const shops = await moderationService.listShops();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          ဆိုင်များနှင့် Verified OS စီမံရန်
        </h1>
        <p className="text-sm text-muted-foreground">
          စုစုပေါင်း ဆိုင် {shops.length} ဆိုင် · ယုံကြည်ရသော ဆိုင်များကို Verified OS Badge ပေးနိုင်ပြီး Spam ဆိုင်များကို Ban လုပ်နိုင်ပါသည်။
        </p>
      </div>

      {shops.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <Store className="size-10 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">
              ဆိုင်အသစ် မဖွင့်ရသေးပါ။
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {shops.map(({ shop, ownerName, ownerEmail }) => {
            const directActive = isDirectContactActive(shop);
            return (
              <Card key={shop.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/shops/${shop.slug}`}
                        target="_blank"
                        className="font-heading text-base font-semibold hover:underline"
                      >
                        {shop.name}
                      </Link>
                      {shop.isVerified && (
                        <Badge className="gap-1 text-[11px]">
                          <CheckCircle2 className="size-3" /> Verified OS
                        </Badge>
                      )}
                      {directActive && (
                        <Badge variant="secondary" className="text-[11px]">
                          Direct Contact Active
                        </Badge>
                      )}
                      {shop.isBanned && (
                        <Badge variant="destructive" className="text-[11px]">
                          Banned
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Owner: {ownerName} ({ownerEmail})
                    </p>

                    {(shop.township || shop.region) && (
                      <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3.5" />
                        <span>
                          {[shop.township, shop.region].filter(Boolean).join(", ")}
                        </span>
                      </p>
                    )}
                  </div>

                  <ShopModerationActions
                    shopId={shop.id}
                    shopName={shop.name}
                    isVerified={shop.isVerified}
                    isBanned={shop.isBanned}
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminShopsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      }
    >
      <AdminShopsContent />
    </Suspense>
  );
}
