import { Suspense } from "react";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/seller/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";
import { productService } from "@/services/product.service";
import { isDirectContactActive, shopService } from "@/services/shop.service";

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireRole(["SELLER", "ADMIN"], `/seller/products/${id}/edit`);

  const [shop, product, categories] = await Promise.all([
    shopService.getSellerShop(session.user.id),
    productService.getSellerProduct(session.user.id, id),
    productService.listCategories(),
  ]);

  if (!shop || !product) {
    notFound();
  }

  return (
    <ProductForm
      categories={categories.map((c) => ({
        id: c.id,
        nameMm: c.nameMm,
        nameEn: c.nameEn,
      }))}
      directContactActive={isDirectContactActive(shop)}
      initialProduct={{
        id: product.id,
        title: product.title,
        description: product.description,
        priceMmk: product.priceMmk,
        categoryId: product.categoryId,
        stockStatus: product.stockStatus,
        images: product.images,
        tags: product.tags,
        hybridMode: product.hybridMode,
        isPublished: product.isPublished,
      }}
    />
  );
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <EditProductContent params={params} />
    </Suspense>
  );
}
