import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["BUYER", "SELLER", "ADMIN"]);

export const stockStatusEnum = pgEnum("stock_status", [
  "IN_STOCK",
  "LOW_STOCK",
  "OUT_OF_STOCK",
  "PREORDER",
]);

export const hybridModeEnum = pgEnum("hybrid_mode", [
  "IN_PLATFORM",
  "DIRECT_CONTACT",
  "HYBRID",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "CONFIRMED",
  "DELIVERED",
  "CANCELLED",
]);

export const monetizationPlanTypeEnum = pgEnum("monetization_plan_type", [
  "DIRECT_CONTACT_MONTHLY",
  "PRODUCT_BOOST_7D",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "KBZPAY",
  "WAVEPAY",
  "MMQR",
]);

export const paymentSlipStatusEnum = pgEnum("payment_slip_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

export const aiFeatureEnum = pgEnum("ai_feature", [
  "LISTING_HELPER",
  "SMART_SEARCH",
  "AUTO_REPLY",
]);

export const analyticsEventTypeEnum = pgEnum("analytics_event_type", [
  "PRODUCT_VIEW",
  "DIRECT_CONTACT_CLICK",
]);
