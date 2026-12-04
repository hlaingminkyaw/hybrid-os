import "server-only";

import type { Category, Product } from "@/db/schema";
import { parseMMK } from "@/lib/format";
import {
  HYBRID_MODE_VALUES,
  STOCK_STATUS_VALUES,
  type HybridMode,
  type StockStatus,
} from "@/lib/product-constants";
import { appendShortSuffix, createBaseSlug } from "@/lib/slug";
import { categoryRepository } from "@/repositories/category.repository";
import {
  productRepository,
  type ProductWithCategory,
} from "@/repositories/product.repository";
import { shopRepository } from "@/repositories/shop.repository";
import {
  buildProductEmbeddingText,
  generateEmbedding,
} from "@/services/embedding.service";

export interface UpsertProductInput {
  title: string;
  description?: string;
  /** Accepts numeric or Burmese-digit string, e.g. "25000" or "၂၅၀၀၀" */
  priceInput: string;
  categoryId?: string | null;
  stockStatus: StockStatus;
  images: string[];
  tagsInput?: string;
  hybridMode: HybridMode;
  isPublished: boolean;
}

export type ProductServiceResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<keyof UpsertProductInput, string>>;
    };

function isValidImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/") && !trimmed.includes("..")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function parseTags(raw?: string): string[] {
  if (!raw) return [];
  const unique = new Set<string>();
  for (const part of raw.split(/[,၊\n]/)) {
    const clean = part.trim().slice(0, 40);
    if (clean) unique.add(clean);
    if (unique.size >= 15) break;
  }
  return Array.from(unique);
}

async function generateUniqueProductSlug(title: string): Promise<string> {
  const base = createBaseSlug(title, "item");
  if (!(await productRepository.slugExists(base))) {
    return base;
  }

  for (let i = 0; i < 5; i++) {
    const candidate = appendShortSuffix(base);
    if (!(await productRepository.slugExists(candidate))) {
      return candidate;
    }
  }

  return appendShortSuffix(`${base}-${Date.now().toString(36)}`);
}

function validateProductInput(input: UpsertProductInput) {
  const fieldErrors: Partial<Record<keyof UpsertProductInput, string>> = {};

  const title = input.title.trim();
  if (title.length < 2 || title.length > 140) {
    fieldErrors.title = "ပစ္စည်းအမည်သည် အနည်းဆုံး ၂ လုံးမှ အများဆုံး ၁၄၀ လုံး ရှိရပါမည်။";
  }

  const description = input.description?.trim() || null;
  if (description && description.length > 3000) {
    fieldErrors.description = "ဖော်ပြချက်သည် စာလုံး ၃၀၀၀ ထက် မကျော်ရပါ။";
  }

  const priceMmk = parseMMK(input.priceInput);
  if (priceMmk === null || priceMmk < 0 || priceMmk > 1_000_000_000) {
    fieldErrors.priceInput =
      "ဈေးနှုန်း (MMK) ကို မှန်ကန်စွာ ထည့်သွင်းပါ (ဥပမာ 25000)။";
  }

  if (!STOCK_STATUS_VALUES.includes(input.stockStatus)) {
    fieldErrors.stockStatus = "Stock အခြေအနေ မမှန်ကန်ပါ။";
  }

  if (!HYBRID_MODE_VALUES.includes(input.hybridMode)) {
    fieldErrors.hybridMode = "Hybrid Mode ရွေးချယ်မှု မမှန်ကန်ပါ။";
  }

  const images = (input.images ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 5);

  if (images.some((u) => !isValidImageUrl(u))) {
    fieldErrors.images = "ပုံလမ်းကြောင်းအချို့ မမှန်ကန်ပါ။";
  }

  const categoryId = input.categoryId?.trim() || null;
  const tags = parseTags(input.tagsInput);

  return {
    fieldErrors,
    parsed: {
      title,
      description,
      priceMmk: priceMmk ?? 0,
      categoryId,
      stockStatus: input.stockStatus,
      images,
      tags,
      hybridMode: input.hybridMode,
      isPublished: Boolean(input.isPublished),
    },
  };
}

export const productService = {
  async listCategories(): Promise<Category[]> {
    return categoryRepository.findAllOrdered();
  },

  async listSellerProducts(ownerId: string): Promise<{
    shopId: string | null;
    products: ProductWithCategory[];
  }> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { shopId: null, products: [] };
    }
    const items = await productRepository.findByShopId(shop.id);
    return { shopId: shop.id, products: items };
  },

  async listPublicShopProducts(shopId: string): Promise<Product[]> {
    return productRepository.findPublicByShopId(shopId);
  },

  async countSellerProducts(shopId: string): Promise<number> {
    return productRepository.countByShopId(shopId);
  },

  async getSellerProduct(
    ownerId: string,
    productId: string,
  ): Promise<Product | undefined> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) return undefined;
    return productRepository.findByIdForShop(productId, shop.id);
  },

  async createSellerProduct(
    ownerId: string,
    input: UpsertProductInput,
  ): Promise<ProductServiceResult<Product>> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return {
        ok: false,
        error: "ပစ္စည်းမတင်မီ ဆိုင် Profile ကို အရင်ဖန်တီးပေးပါ။",
      };
    }

    const { fieldErrors, parsed } = validateProductInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: "ဖြည့်သွင်းထားသော အချက်အလက်အချို့ကို ပြန်လည်စစ်ဆေးပါ။",
        fieldErrors,
      };
    }

    const slug = await generateUniqueProductSlug(parsed.title);
    const created = await productRepository.create({
      shopId: shop.id,
      slug,
      ...parsed,
    });

    // Best-effort semantic embedding for Burmese Smart Search (T-6.1)
    const embedding = await generateEmbedding(
      buildProductEmbeddingText(created),
      "RETRIEVAL_DOCUMENT",
    );
    if (embedding) {
      await productRepository.updateEmbedding(created.id, embedding).catch(() => {});
    }

    return { ok: true, data: created };
  },

  async updateSellerProduct(
    ownerId: string,
    productId: string,
    input: UpsertProductInput,
  ): Promise<ProductServiceResult<Product>> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { ok: false, error: "ဆိုင်အချက်အလက် မတွေ့ပါ။" };
    }

    const { fieldErrors, parsed } = validateProductInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: "ဖြည့်သွင်းထားသော အချက်အလက်အချို့ကို ပြန်လည်စစ်ဆေးပါ။",
        fieldErrors,
      };
    }

    const updated = await productRepository.updateForShop(
      productId,
      shop.id,
      parsed,
    );

    if (!updated) {
      return { ok: false, error: "ပစ္စည်းမတွေ့ပါ သို့မဟုတ် ပြင်ဆင်ခွင့် မရှိပါ။" };
    }

    const embedding = await generateEmbedding(
      buildProductEmbeddingText(updated),
      "RETRIEVAL_DOCUMENT",
    );
    if (embedding) {
      await productRepository.updateEmbedding(updated.id, embedding).catch(() => {});
    }

    return { ok: true, data: updated };
  },

  async deleteSellerProduct(
    ownerId: string,
    productId: string,
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { ok: false, error: "ဆိုင်အချက်အလက် မတွေ့ပါ။" };
    }

    const removed = await productRepository.deleteForShop(productId, shop.id);
    if (!removed) {
      return { ok: false, error: "ပစ္စည်းဖျက်ရာတွင် အမှားဖြစ်ပွားပါသည်။" };
    }

    return { ok: true };
  },
};
