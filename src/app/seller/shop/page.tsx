import { Suspense } from "react";

import {
  ShopProfileForm,
  type ShopFormInitialData,
} from "@/components/seller/shop-profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";
import { isDirectContactActive, shopService } from "@/services/shop.service";

async function SellerShopContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/shop");
  const shop = await shopService.getSellerShop(session.user.id);

  const initialShop: ShopFormInitialData | null = shop
    ? {
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        bio: shop.bio,
        logoUrl: shop.logoUrl,
        region: shop.region,
        township: shop.township,
        phone: shop.phone,
        viberPhone: shop.viberPhone,
        messengerUrl: shop.messengerUrl,
        isVerified: shop.isVerified,
        directContactActive: isDirectContactActive(shop),
      }
    : null;

  return <ShopProfileForm initialShop={initialShop} />;
}

export default function SellerShopPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      }
    >
      <SellerShopContent />
    </Suspense>
  );
}
