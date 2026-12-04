export const STOCK_STATUS_VALUES = [
  "IN_STOCK",
  "LOW_STOCK",
  "OUT_OF_STOCK",
  "PREORDER",
] as const;

export type StockStatus = (typeof STOCK_STATUS_VALUES)[number];

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  IN_STOCK: "ပစ္စည်းရှိသည် (In Stock)",
  LOW_STOCK: "လက်ကျန်နည်း (Low Stock)",
  OUT_OF_STOCK: "ပစ္စည်းကုန်ပြီ (Out of Stock)",
  PREORDER: "ကြိုတင်မှာယူ (Pre-order)",
};

export const HYBRID_MODE_VALUES = [
  "IN_PLATFORM",
  "DIRECT_CONTACT",
  "HYBRID",
] as const;

export type HybridMode = (typeof HYBRID_MODE_VALUES)[number];

export const HYBRID_MODE_META: Record<
  HybridMode,
  { label: string; shortLabel: string; description: string }
> = {
  IN_PLATFORM: {
    label: "Website အော်ဒါ (Flow A)",
    shortLabel: "In-Platform",
    description: "ဝယ်သူက Website မှတဆင့် အော်ဒါတင်ပြီး Dashboard တွင် လက်ခံမည်",
  },
  DIRECT_CONTACT: {
    label: "တိုက်ရိုက်ဆက်သွယ် (Flow B)",
    shortLabel: "Direct Contact",
    description: "Messenger / Viber / ဖုန်း ခလုတ်များဖြင့် တိုက်ရိုက်ဆက်သွယ်မည် (Plan လိုအပ်)",
  },
  HYBRID: {
    label: "နှစ်မျိုးလုံး (Hybrid)",
    shortLabel: "Hybrid",
    description: "Website အော်ဒါနှင့် တိုက်ရိုက်ဆက်သွယ်ခလုတ် နှစ်မျိုးလုံး ပြသမည်",
  },
};
