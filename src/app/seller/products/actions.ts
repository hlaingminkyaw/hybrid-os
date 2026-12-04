"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/services/auth.service";
import {
  productService,
  type UpsertProductInput,
} from "@/services/product.service";

export async function createProductAction(input: UpsertProductInput) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/products/new");
  const result = await productService.createSellerProduct(session.user.id, input);

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/products");
    revalidatePath("/");
  }

  return result;
}

export async function updateProductAction(
  productId: string,
  input: UpsertProductInput,
) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/products");
  const result = await productService.updateSellerProduct(
    session.user.id,
    productId,
    input,
  );

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/products");
    revalidatePath(`/seller/products/${productId}/edit`);
    revalidatePath("/");
  }

  return result;
}

export async function deleteProductAction(productId: string) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller/products");
  const result = await productService.deleteSellerProduct(
    session.user.id,
    productId,
  );

  if (result.ok) {
    revalidatePath("/seller");
    revalidatePath("/seller/products");
    revalidatePath("/");
  }

  return result;
}
