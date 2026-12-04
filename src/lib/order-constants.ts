export const ORDER_STATUS_VALUES = [
  "PENDING",
  "CONFIRMED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortLabel: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  PENDING: {
    label: "စောင့်ဆိုင်းဆဲ (Pending)",
    shortLabel: "Pending",
    variant: "secondary",
  },
  CONFIRMED: {
    label: "အတည်ပြုပြီး (Confirmed)",
    shortLabel: "Confirmed",
    variant: "default",
  },
  DELIVERED: {
    label: "ပို့ဆောင်ပြီး (Delivered)",
    shortLabel: "Delivered",
    variant: "outline",
  },
  CANCELLED: {
    label: "ပယ်ဖျက်ပြီး (Cancelled)",
    shortLabel: "Cancelled",
    variant: "destructive",
  },
};
