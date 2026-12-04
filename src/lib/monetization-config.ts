export const MONETIZATION_PLAN_VALUES = [
  "DIRECT_CONTACT_MONTHLY",
  "PRODUCT_BOOST_7D",
] as const;

export type MonetizationPlanType = (typeof MONETIZATION_PLAN_VALUES)[number];

export interface MonetizationPlanConfig {
  id: MonetizationPlanType;
  nameMm: string;
  nameEn: string;
  priceMmk: number;
  durationDays: number;
  descriptionMm: string;
  featuresMm: string[];
  requiresProduct: boolean;
}

export const MONETIZATION_PLANS: Record<
  MonetizationPlanType,
  MonetizationPlanConfig
> = {
  DIRECT_CONTACT_MONTHLY: {
    id: "DIRECT_CONTACT_MONTHLY",
    nameMm: "Direct Contact လစဉ် Plan",
    nameEn: "Direct Contact Unlock Monthly",
    priceMmk: 15000,
    durationDays: 30,
    descriptionMm:
      "သင့်ဆိုင်ရှိ ပစ္စည်းတိုင်းတွင် Messenger, Viber နှင့် ဖုန်းခလုတ်များကို ၃၀ ရက်ကြာ ဖွင့်ပေးပါမည်။",
    featuresMm: [
      "ပစ္စည်းစာမျက်နှာတိုင်းတွင် Messenger / Viber / ဖုန်း ခလုတ်များ ပွင့်မည်",
      "ဆိုင် Profile စာမျက်နှာတွင် တိုက်ရိုက်ဆက်သွယ်ခလုတ်များ ပွင့်မည်",
      "AI Listing Helper နေ့စဉ် အသုံးပြုခွင့် ပိုမိုရရှိမည်",
    ],
    requiresProduct: false,
  },
  PRODUCT_BOOST_7D: {
    id: "PRODUCT_BOOST_7D",
    nameMm: "၇ ရက် ပစ္စည်း Boost",
    nameEn: "7-Day Product Boost",
    priceMmk: 5000,
    durationDays: 7,
    descriptionMm:
      "ရွေးချယ်ထားသော ပစ္စည်းကို ၇ ရက်ကြာ Featured Badge ဖြင့် Marketplace ထိပ်ဆုံးတွင် ဦးစားပေး ပြသပါမည်။",
    featuresMm: [
      "Featured Badge အထူးတံဆိပ် ပြသပေးမည်",
      "Marketplace ပင်မစာမျက်နှာနှင့် Category ထိပ်ဆုံးတွင် ဦးစားပေး စီပေးမည်",
      "ဝယ်သူများ ပိုမိုမြင်တွေ့နိုင်မည်",
    ],
    requiresProduct: true,
  },
};

export const PAYMENT_METHOD_VALUES = ["KBZPAY", "WAVEPAY", "MMQR"] as const;
export type PaymentMethod = (typeof PAYMENT_METHOD_VALUES)[number];

export interface PlatformPaymentAccount {
  id: PaymentMethod;
  label: string;
  accountName: string;
  accountNumber: string;
  noteMm: string;
}

export const PLATFORM_PAYMENT_ACCOUNTS: Record<
  PaymentMethod,
  PlatformPaymentAccount
> = {
  KBZPAY: {
    id: "KBZPAY",
    label: "KBZPay (KPay)",
    accountName:
      process.env.NEXT_PUBLIC_KPAY_NAME || "Hybrid OS Marketplace",
    accountNumber:
      process.env.NEXT_PUBLIC_KPAY_PHONE || "09-790-000-001",
    noteMm: "KBZPay မှ ငွေလွှဲပြီး ပြေစာပုံနှင့် Transaction နောက်ဆုံး ၆ လုံးကို ထည့်သွင်းပါ။",
  },
  WAVEPAY: {
    id: "WAVEPAY",
    label: "WavePay",
    accountName:
      process.env.NEXT_PUBLIC_WAVEPAY_NAME || "Hybrid OS Marketplace",
    accountNumber:
      process.env.NEXT_PUBLIC_WAVEPAY_PHONE || "09-790-000-002",
    noteMm: "WavePay မှ ငွေလွှဲပြီး ပြေစာပုံနှင့် Transaction နောက်ဆုံး ၆ လုံးကို ထည့်သွင်းပါ။",
  },
  MMQR: {
    id: "MMQR",
    label: "MMQR (Any Bank / Wallet)",
    accountName:
      process.env.NEXT_PUBLIC_MMQR_NAME || "Hybrid OS Marketplace",
    accountNumber:
      process.env.NEXT_PUBLIC_MMQR_ID || "MMQR-HYBRIDOS-001",
    noteMm: "မည်သည့် Bank/Wallet မဆို MMQR ဖြင့် ငွေလွှဲပြီး ပြေစာပုံနှင့် နောက်ဆုံး ၆ လုံးကို ထည့်သွင်းပါ။",
  },
};

export const PAYMENT_SLIP_STATUS_VALUES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;

export type PaymentSlipStatus = (typeof PAYMENT_SLIP_STATUS_VALUES)[number];

export const PAYMENT_SLIP_STATUS_META: Record<
  PaymentSlipStatus,
  {
    label: string;
    shortLabel: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  PENDING: {
    label: "စစ်ဆေးနေဆဲ (Pending)",
    shortLabel: "Pending",
    variant: "secondary",
  },
  APPROVED: {
    label: "အတည်ပြုပြီး (Approved)",
    shortLabel: "Approved",
    variant: "default",
  },
  REJECTED: {
    label: "ငြင်းပယ်ပြီး (Rejected)",
    shortLabel: "Rejected",
    variant: "destructive",
  },
};
