import "server-only";

import type { Category } from "@/db/schema";
import { parseMMK } from "@/lib/format";
import { categoryRepository } from "@/repositories/category.repository";
import {
  productRepository,
  type MarketplaceSort,
  type PublicProductDetail,
  type PublicProductListItem,
} from "@/repositories/product.repository";
import { isDirectContactActive } from "@/services/shop.service";

export interface MarketplaceSearchParams {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
}

const VALID_SORTS: readonly MarketplaceSort[] = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
];

function parseSort(raw?: string): MarketplaceSort {
  if (raw && (VALID_SORTS as readonly string[]).includes(raw)) {
    return raw as MarketplaceSort;
  }
  return "featured";
}

export function isProductBoosted(boostedUntil: Date | null): boolean {
  if (!boostedUntil) return false;
  return boostedUntil.getTime() > Date.now();
}

export interface ProductDetailView extends PublicProductDetail {
  isBoosted: boolean;
  canDirectContact: boolean;
  canOrderInPlatform: boolean;
  directContactLockedHint: boolean;
  relatedProducts: PublicProductListItem[];
}

export const marketplaceService = {
  async listCategories(): Promise<Category[]> {
    return categoryRepository.findAllOrdered();
  },

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return categoryRepository.findBySlug(slug);
  },

  async browseMarketplace(params: MarketplaceSearchParams): Promise<{
    items: PublicProductListItem[];
    total: number;
    activeCategory: Category | null;
    appliedFilters: {
      q: string;
      minPriceMmk?: number;
      maxPriceMmk?: number;
      sort: MarketplaceSort;
    };
  }> {
    let activeCategory: Category | null = null;
    if (params.category?.trim()) {
      activeCategory =
        (await categoryRepository.findBySlug(params.category.trim())) ?? null;
    }

    const minPriceMmk = params.min ? (parseMMK(params.min) ?? undefined) : undefined;
    const maxPriceMmk = params.max ? (parseMMK(params.max) ?? undefined) : undefined;
    const sort = parseSort(params.sort);
    const q = params.q?.trim() ?? "";

    const { items, total } = await productRepository.findPublicListings({
      q: q || undefined,
      categoryId: activeCategory?.id,
      minPriceMmk,
      maxPriceMmk,
      sort,
      limit: 24,
      offset: 0,
    });

    return {
      items,
      total,
      activeCategory,
      appliedFilters: { q, minPriceMmk, maxPriceMmk, sort },
    };
  },

  async getProductDetailBySlug(
    slug: string,
  ): Promise<ProductDetailView | undefined> {
    const detail = await productRepository.findPublicBySlug(slug);
    if (!detail) return undefined;

    const { product, shop } = detail;
    const shopDirectUnlocked = isDirectContactActive(shop);
    const hasAnyContactLink = Boolean(
      shop.messengerUrl || shop.viberPhone || shop.phone,
    );
    const modeAllowsDirect =
      product.hybridMode === "DIRECT_CONTACT" || product.hybridMode === "HYBRID";

    const canDirectContact =
      shopDirectUnlocked && modeAllowsDirect && hasAnyContactLink;

    // Always allow in-platform ordering if mode includes it OR if direct contact isn't active yet
    const canOrderInPlatform =
      product.hybridMode === "IN_PLATFORM" ||
      product.hybridMode === "HYBRID" ||
      !canDirectContact;

    const relatedProducts = await productRepository.findRelatedPublic(
      product.id,
      shop.id,
      product.categoryId,
      4,
    );

    return {
      ...detail,
      isBoosted: isProductBoosted(product.boostedUntil),
      canDirectContact,
      canOrderInPlatform,
      directContactLockedHint: modeAllowsDirect && !shopDirectUnlocked,
      relatedProducts,
    };
  },
};
