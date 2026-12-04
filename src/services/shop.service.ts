import "server-only";

import type { Shop } from "@/db/schema";
import { normalizeMyanmarPhone } from "@/lib/phone";
import { appendShortSuffix, createBaseSlug } from "@/lib/slug";
import { shopRepository } from "@/repositories/shop.repository";

export interface UpsertShopInput {
  name: string;
  bio?: string;
  logoUrl?: string;
  region: string;
  township: string;
  phone?: string;
  viberPhone?: string;
  messengerUrl?: string;
}

export type ShopServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof UpsertShopInput, string>> };

function normalizeMessengerUrl(raw?: string): { value: string | null; valid: boolean } {
  const trimmed = raw?.trim();
  if (!trimmed) return { value: null, valid: true };

  // Allow plain username like "myashop" or "@myashop"
  if (/^@?[a-zA-Z0-9._-]{2,64}$/.test(trimmed)) {
    return { value: `https://m.me/${trimmed.replace(/^@/, "")}`, valid: true };
  }

  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { value: null, valid: false };
    }
    return { value: url.toString(), valid: true };
  } catch {
    return { value: null, valid: false };
  }
}

function normalizeOptionalImageUrl(raw?: string): { value: string | null; valid: boolean } {
  const trimmed = raw?.trim();
  if (!trimmed) return { value: null, valid: true };

  // Allow local uploaded paths under /uploads/
  if (trimmed.startsWith("/uploads/") && !trimmed.includes("..")) {
    return { value: trimmed, valid: true };
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { value: null, valid: false };
    }
    return { value: url.toString(), valid: true };
  } catch {
    return { value: null, valid: false };
  }
}

async function generateUniqueShopSlug(name: string): Promise<string> {
  const base = createBaseSlug(name, "shop");
  if (!(await shopRepository.slugExists(base))) {
    return base;
  }

  for (let i = 0; i < 5; i++) {
    const candidate = appendShortSuffix(base);
    if (!(await shopRepository.slugExists(candidate))) {
      return candidate;
    }
  }

  return appendShortSuffix(`${base}-${Date.now().toString(36)}`);
}

export function isDirectContactActive(
  shop: Pick<Shop, "directContactUnlockedUntil">,
): boolean {
  if (!shop.directContactUnlockedUntil) return false;
  return shop.directContactUnlockedUntil.getTime() > Date.now();
}

export const shopService = {
  async getSellerShop(ownerId: string): Promise<Shop | undefined> {
    return shopRepository.findByOwnerId(ownerId);
  },

  async getPublicShopBySlug(slug: string): Promise<Shop | undefined> {
    const shop = await shopRepository.findBySlug(slug);
    if (!shop || shop.isBanned) return undefined;
    return shop;
  },

  async upsertSellerShop(
    ownerId: string,
    input: UpsertShopInput,
  ): Promise<ShopServiceResult<Shop>> {
    const fieldErrors: Partial<Record<keyof UpsertShopInput, string>> = {};

    const name = input.name.trim();
    if (name.length < 2 || name.length > 80) {
      fieldErrors.name = "ဆိုင်အမည်သည် အနည်းဆုံး ၂ လုံးမှ အများဆုံး ၈၀ လုံး ရှိရပါမည်။";
    }

    const bio = input.bio?.trim() || null;
    if (bio && bio.length > 500) {
      fieldErrors.bio = "ဆိုင်မိတ်ဆက်စာသည် စာလုံး ၅၀၀ ထက် မကျော်ရပါ။";
    }

    const region = input.region.trim();
    if (!region) {
      fieldErrors.region = "တိုင်းဒေသကြီး / ပြည်နယ် ရွေးချယ်ပါ။";
    }

    const township = input.township.trim();
    if (township.length < 2 || township.length > 80) {
      fieldErrors.township = "မြို့နယ်အမည် ထည့်သွင်းပါ။";
    }

    const logoCheck = normalizeOptionalImageUrl(input.logoUrl);
    if (!logoCheck.valid) {
      fieldErrors.logoUrl = "Logo ပုံလမ်းကြောင်း မမှန်ကန်ပါ။";
    }

    let phone: string | null = null;
    if (input.phone?.trim()) {
      phone = normalizeMyanmarPhone(input.phone);
      if (!phone) {
        fieldErrors.phone = "မြန်မာဖုန်းနံပါတ် မှားယွင်းနေပါသည် (ဥပမာ 09xxxxxxxxx)။";
      }
    }

    let viberPhone: string | null = null;
    if (input.viberPhone?.trim()) {
      viberPhone = normalizeMyanmarPhone(input.viberPhone);
      if (!viberPhone) {
        fieldErrors.viberPhone = "Viber ဖုန်းနံပါတ် မှားယွင်းနေပါသည် (ဥပမာ 09xxxxxxxxx)။";
      }
    }

    const messengerCheck = normalizeMessengerUrl(input.messengerUrl);
    if (!messengerCheck.valid) {
      fieldErrors.messengerUrl =
        "Messenger link သို့မဟုတ် Page username မှန်ကန်စွာ ထည့်ပါ (ဥပမာ https://m.me/myashop)။";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: "ဖြည့်သွင်းထားသော အချက်အလက်အချို့ကို ပြန်လည်စစ်ဆေးပါ။",
        fieldErrors,
      };
    }

    const existing = await shopRepository.findByOwnerId(ownerId);

    if (existing) {
      const updated = await shopRepository.updateByOwnerId(ownerId, {
        name,
        bio,
        logoUrl: logoCheck.value,
        region,
        township,
        phone,
        viberPhone,
        messengerUrl: messengerCheck.value,
      });

      if (!updated) {
        return { ok: false, error: "ဆိုင်အချက်အလက် ပြင်ဆင်ရာတွင် အမှားဖြစ်ပွားပါသည်။" };
      }
      return { ok: true, data: updated };
    }

    const slug = await generateUniqueShopSlug(name);
    const created = await shopRepository.create({
      ownerId,
      name,
      slug,
      bio,
      logoUrl: logoCheck.value,
      region,
      township,
      phone,
      viberPhone,
      messengerUrl: messengerCheck.value,
    });

    return { ok: true, data: created };
  },
};
