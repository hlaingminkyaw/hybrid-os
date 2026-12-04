import { Suspense } from "react";
import Link from "next/link";

import { ProductForm } from "@/components/seller/product-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";
import { productService } from "@/services/product.service";
import { isDirectContactActive, shopService } from "@/services/shop.service";

async function NewProductContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/products/new");
  const [shop, categories] = await Promise.all([
    shopService.getSellerShop(session.user.id),
    productService.listCategories(),
  ]);

  if (!shop) {
    return (
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle>ဆိုင် Profile အရင်ဖန်တီးပါ</CardTitle>
          <CardDescription>
            ပစ္စည်းအသစ် မတင်မီ သင့် Online Shop Profile ကို ဖြည့်သွင်းပေးပါ။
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
    <ProductForm
      categories={categories.map((c) => ({
        id: c.id,
        nameMm: c.nameMm,
        nameEn: c.nameEn,
      }))}
      directContactActive={isDirectContactActive(shop)}
    />
  );
}

export default function NewProductPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <NewProductContent />
    </Suspense>
  );
}
