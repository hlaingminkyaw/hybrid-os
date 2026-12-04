import "server-only";

import type { PaymentSlip } from "@/db/schema";
import { burmeseToAsciiDigits } from "@/lib/format";
import {
  MONETIZATION_PLANS,
  MONETIZATION_PLAN_VALUES,
  PAYMENT_METHOD_VALUES,
  type MonetizationPlanType,
  type PaymentMethod,
  type PaymentSlipStatus,
} from "@/lib/monetization-config";
import {
  paymentSlipRepository,
  type AdminPaymentSlipItem,
  type SellerPaymentSlipItem,
} from "@/repositories/payment-slip.repository";
import { productRepository } from "@/repositories/product.repository";
import { shopRepository } from "@/repositories/shop.repository";

export interface SubmitPaymentSlipInput {
  planType: MonetizationPlanType;
  productId?: string | null;
  paymentMethod: PaymentMethod;
  transactionLast6: string;
  slipImageUrl: string;
}

export type MonetizationServiceResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<keyof SubmitPaymentSlipInput, string>>;
    };

function isValidSlipImageUrl(raw: string): boolean {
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

function addDaysFrom(base: Date | null | undefined, days: number): Date {
  const now = Date.now();
  const startMs = base && base.getTime() > now ? base.getTime() : now;
  return new Date(startMs + days * 24 * 60 * 60 * 1000);
}

export const monetizationService = {
  async submitPaymentSlip(
    ownerId: string,
    input: SubmitPaymentSlipInput,
  ): Promise<MonetizationServiceResult<PaymentSlip>> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return {
        ok: false,
        error: "Upgrade မလုပ်မီ ဆိုင် Profile ကို အရင်ဖန်တီးပေးပါ။",
      };
    }

    const fieldErrors: Partial<Record<keyof SubmitPaymentSlipInput, string>> =
      {};

    if (!MONETIZATION_PLAN_VALUES.includes(input.planType)) {
      fieldErrors.planType = "Plan ရွေးချယ်မှု မမှန်ကန်ပါ။";
    }

    if (!PAYMENT_METHOD_VALUES.includes(input.paymentMethod)) {
      fieldErrors.paymentMethod = "ငွေလွှဲနည်းလမ်း ရွေးချယ်မှု မမှန်ကန်ပါ။";
    }

    const digitsOnly = burmeseToAsciiDigits(input.transactionLast6).replace(
      /\D/g,
      "",
    );
    if (digitsOnly.length !== 6) {
      fieldErrors.transactionLast6 =
        "Transaction ID နောက်ဆုံး ဂဏန်း ၆ လုံး တိတိကျကျ ထည့်သွင်းပါ။";
    }

    const slipImageUrl = input.slipImageUrl?.trim() ?? "";
    if (!isValidSlipImageUrl(slipImageUrl)) {
      fieldErrors.slipImageUrl = "ငွေလွှဲပြေစာ (Payment Slip) ပုံတင်ရန် လိုအပ်ပါသည်။";
    }

    const plan = MONETIZATION_PLANS[input.planType];
    let verifiedProductId: string | null = null;

    if (plan?.requiresProduct) {
      if (!input.productId?.trim()) {
        fieldErrors.productId = "Boost လုပ်မည့် ပစ္စည်းကို ရွေးချယ်ပါ။";
      } else {
        const ownedProduct = await productRepository.findByIdForShop(
          input.productId.trim(),
          shop.id,
        );
        if (!ownedProduct) {
          fieldErrors.productId = "ရွေးချယ်ထားသော ပစ္စည်းကို မတွေ့ပါ။";
        } else {
          verifiedProductId = ownedProduct.id;
        }
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: "ဖြည့်သွင်းထားသော အချက်အလက်အချို့ကို ပြန်လည်စစ်ဆေးပါ။",
        fieldErrors,
      };
    }

    const created = await paymentSlipRepository.create({
      shopId: shop.id,
      productId: verifiedProductId,
      planType: plan.id,
      amountMmk: plan.priceMmk,
      paymentMethod: input.paymentMethod,
      transactionLast6: digitsOnly,
      slipImageUrl,
      status: "PENDING",
    });

    return { ok: true, data: created };
  },

  async listSellerSlips(ownerId: string): Promise<{
    shopId: string | null;
    slips: SellerPaymentSlipItem[];
  }> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { shopId: null, slips: [] };
    }
    const slips = await paymentSlipRepository.findByShopId(shop.id);
    return { shopId: shop.id, slips };
  },

  async listAdminSlips(
    statusFilter?: PaymentSlipStatus,
  ): Promise<AdminPaymentSlipItem[]> {
    return paymentSlipRepository.findAllForAdmin(statusFilter);
  },

  async countPendingSlips(): Promise<number> {
    return paymentSlipRepository.countPending();
  },

  async approvePaymentSlip(
    adminUserId: string,
    slipId: string,
  ): Promise<
    | { ok: true; shopSlug: string; productSlug: string | null }
    | { ok: false; error: string }
  > {
    const record = await paymentSlipRepository.findByIdWithContext(slipId);
    if (!record) {
      return { ok: false, error: "ငွေလွှဲပြေစာ မတွေ့ပါ။" };
    }

    if (record.slip.status !== "PENDING") {
      return { ok: false, error: "ဤပြေစာကို စစ်ဆေးပြီးသားဖြစ်ပါသည်။" };
    }

    const plan = MONETIZATION_PLANS[record.slip.planType];

    if (record.slip.planType === "DIRECT_CONTACT_MONTHLY") {
      const unlockedUntil = addDaysFrom(
        record.shop.directContactUnlockedUntil,
        plan.durationDays,
      );
      const ok = await paymentSlipRepository.approveAndGrantEntitlement({
        slipId,
        reviewerId: adminUserId,
        entitlement: {
          kind: "DIRECT_CONTACT",
          shopId: record.shop.id,
          unlockedUntil,
        },
      });
      if (!ok) {
        return { ok: false, error: "အတည်ပြုရာတွင် အမှားဖြစ်ပွားပါသည်။" };
      }
      return { ok: true, shopSlug: record.shop.slug, productSlug: null };
    }

    // PRODUCT_BOOST_7D
    if (!record.product) {
      return {
        ok: false,
        error: "Boost လုပ်မည့် ပစ္စည်းကို ဖျက်ထားပြီးဖြစ်၍ အတည်ပြုမရပါ။",
      };
    }

    const boostedUntil = addDaysFrom(
      record.product.boostedUntil,
      plan.durationDays,
    );
    const ok = await paymentSlipRepository.approveAndGrantEntitlement({
      slipId,
      reviewerId: adminUserId,
      entitlement: {
        kind: "PRODUCT_BOOST",
        productId: record.product.id,
        boostedUntil,
      },
    });
    if (!ok) {
      return { ok: false, error: "အတည်ပြုရာတွင် အမှားဖြစ်ပွားပါသည်။" };
    }

    return {
      ok: true,
      shopSlug: record.shop.slug,
      productSlug: record.product.slug,
    };
  },

  async rejectPaymentSlip(
    adminUserId: string,
    slipId: string,
    reasonRaw: string,
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    const reason = reasonRaw.trim();
    if (reason.length < 3 || reason.length > 300) {
      return {
        ok: false,
        error: "ငြင်းပယ်ရသည့် အကြောင်းပြချက်ကို အနည်းဆုံး ၃ လုံး ဖြည့်သွင်းပါ။",
      };
    }

    const ok = await paymentSlipRepository.markRejected(
      slipId,
      adminUserId,
      reason,
    );
    if (!ok) {
      return {
        ok: false,
        error: "ငြင်းပယ်ရာတွင် အမှားဖြစ်ပွားပါသည် (သို့မဟုတ် စစ်ဆေးပြီးသားဖြစ်နေသည်)။",
      };
    }

    return { ok: true };
  },
};
