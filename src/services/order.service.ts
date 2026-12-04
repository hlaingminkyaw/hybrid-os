import "server-only";

import crypto from "node:crypto";

import type { Order } from "@/db/schema";
import { ORDER_STATUS_VALUES, type OrderStatus } from "@/lib/order-constants";
import { normalizeMyanmarPhone } from "@/lib/phone";
import {
  orderRepository,
  type BuyerOrderItem,
  type SellerOrderItem,
} from "@/repositories/order.repository";
import { productRepository } from "@/repositories/product.repository";
import { shopRepository } from "@/repositories/shop.repository";

export interface CreateOrderInput {
  productSlug: string;
  customerName: string;
  customerPhone: string;
  deliveryTownship: string;
  quantity: number;
  note?: string;
}

export type OrderServiceResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<keyof CreateOrderInput, string>>;
    };

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ORD-${yy}${mm}${dd}-${rand}`;
}

export const orderService = {
  async createOrderInquiry(
    input: CreateOrderInput,
    buyerId: string | null,
  ): Promise<OrderServiceResult<Order>> {
    const fieldErrors: Partial<Record<keyof CreateOrderInput, string>> = {};

    const customerName = input.customerName.trim();
    if (customerName.length < 2 || customerName.length > 80) {
      fieldErrors.customerName = "အမည်ကို အနည်းဆုံး ၂ လုံး ဖြည့်သွင်းပါ။";
    }

    const normalizedPhone = normalizeMyanmarPhone(input.customerPhone);
    if (!normalizedPhone) {
      fieldErrors.customerPhone =
        "မြန်မာဖုန်းနံပါတ် မှန်ကန်စွာ ထည့်သွင်းပါ (ဥပမာ 09xxxxxxxxx)။";
    }

    const deliveryTownship = input.deliveryTownship.trim();
    if (deliveryTownship.length < 2 || deliveryTownship.length > 100) {
      fieldErrors.deliveryTownship = "ပို့ဆောင်မည့် မြို့နယ်ကို ဖြည့်သွင်းပါ။";
    }

    const quantity = Number.isFinite(input.quantity)
      ? Math.trunc(input.quantity)
      : 0;
    if (quantity < 1 || quantity > 99) {
      fieldErrors.quantity = "အရေအတွက်သည် ၁ မှ ၉၉ အတွင်း ဖြစ်ရပါမည်။";
    }

    const note = input.note?.trim() || null;
    if (note && note.length > 500) {
      fieldErrors.note = "မှတ်ချက်သည် စာလုံး ၅၀၀ ထက် မကျော်ရပါ။";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: "ဖြည့်သွင်းထားသော အချက်အလက်အချို့ကို ပြန်လည်စစ်ဆေးပါ။",
        fieldErrors,
      };
    }

    const detail = await productRepository.findPublicBySlug(input.productSlug);
    if (!detail) {
      return {
        ok: false,
        error: "ဤပစ္စည်းကို ရှာမတွေ့ပါ သို့မဟုတ် ရောင်းချမှု ရပ်နားထားပါသည်။",
      };
    }

    const { product, shop } = detail;
    if (product.stockStatus === "OUT_OF_STOCK") {
      return {
        ok: false,
        error: "လောလောဆယ် ပစ္စည်းကုန်နေပါသည်။",
      };
    }

    // Always compute pricing server-side from the canonical DB product record.
    const unitPriceMmk = product.priceMmk;
    const totalPriceMmk = unitPriceMmk * quantity;

    const created = await orderRepository.create({
      orderCode: generateOrderCode(),
      buyerId,
      shopId: shop.id,
      productId: product.id,
      productTitle: product.title,
      unitPriceMmk,
      quantity,
      totalPriceMmk,
      customerName,
      customerPhone: normalizedPhone!,
      deliveryTownship,
      note,
      status: "PENDING",
    });

    return { ok: true, data: created };
  },

  async listSellerOrders(
    ownerId: string,
    statusFilter?: OrderStatus,
  ): Promise<{ shopId: string | null; orders: SellerOrderItem[] }> {
    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { shopId: null, orders: [] };
    }
    const items = await orderRepository.findByShopId(shop.id, statusFilter);
    return { shopId: shop.id, orders: items };
  },

  async countSellerPendingOrders(shopId: string): Promise<number> {
    return orderRepository.countPendingByShopId(shopId);
  },

  async updateSellerOrderStatus(
    ownerId: string,
    orderId: string,
    nextStatus: OrderStatus,
  ): Promise<{ ok: true; data: Order } | { ok: false; error: string }> {
    if (!ORDER_STATUS_VALUES.includes(nextStatus)) {
      return { ok: false, error: "Order status မမှန်ကန်ပါ။" };
    }

    const shop = await shopRepository.findByOwnerId(ownerId);
    if (!shop) {
      return { ok: false, error: "ဆိုင်အချက်အလက် မတွေ့ပါ။" };
    }

    const updated = await orderRepository.updateStatusForShop(
      orderId,
      shop.id,
      nextStatus,
    );
    if (!updated) {
      return {
        ok: false,
        error: "အော်ဒါမတွေ့ပါ သို့မဟုတ် ပြင်ဆင်ခွင့် မရှိပါ။",
      };
    }

    return { ok: true, data: updated };
  },

  async listBuyerOrders(buyerId: string): Promise<BuyerOrderItem[]> {
    return orderRepository.findByBuyerId(buyerId);
  },
};
