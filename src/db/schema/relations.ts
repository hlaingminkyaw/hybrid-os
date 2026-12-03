import { relations } from "drizzle-orm";

import { aiUsageLogs } from "./ai";
import { accounts, sessions, users } from "./auth";
import { categories, products, shops } from "./marketplace";
import { paymentSlips } from "./monetization";
import { orders } from "./orders";

export const usersRelations = relations(users, ({ one, many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  shop: one(shops, {
    fields: [users.id],
    references: [shops.ownerId],
  }),
  orders: many(orders),
  reviewedPaymentSlips: many(paymentSlips),
  aiUsageLogs: many(aiUsageLogs),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const shopsRelations = relations(shops, ({ one, many }) => ({
  owner: one(users, {
    fields: [shops.ownerId],
    references: [users.id],
  }),
  products: many(products),
  orders: many(orders),
  paymentSlips: many(paymentSlips),
  aiUsageLogs: many(aiUsageLogs),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  shop: one(shops, {
    fields: [products.shopId],
    references: [shops.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  orders: many(orders),
  paymentSlips: many(paymentSlips),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.id],
  }),
  shop: one(shops, {
    fields: [orders.shopId],
    references: [shops.id],
  }),
  product: one(products, {
    fields: [orders.productId],
    references: [products.id],
  }),
}));

export const paymentSlipsRelations = relations(paymentSlips, ({ one }) => ({
  shop: one(shops, {
    fields: [paymentSlips.shopId],
    references: [shops.id],
  }),
  product: one(products, {
    fields: [paymentSlips.productId],
    references: [products.id],
  }),
  reviewer: one(users, {
    fields: [paymentSlips.reviewedBy],
    references: [users.id],
  }),
}));

export const aiUsageLogsRelations = relations(aiUsageLogs, ({ one }) => ({
  user: one(users, {
    fields: [aiUsageLogs.userId],
    references: [users.id],
  }),
  shop: one(shops, {
    fields: [aiUsageLogs.shopId],
    references: [shops.id],
  }),
}));
