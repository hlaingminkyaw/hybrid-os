import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";

import { db } from "@/db";
import * as schema from "@/db/schema";

export const USER_ROLES = ["BUYER", "SELLER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

function getTrustedOrigins(): string[] {
  const origins = new Set<string>(["http://localhost:3000"]);
  const candidates = [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_BRANCH_URL
      ? `https://${process.env.VERCEL_BRANCH_URL}`
      : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      origins.add(new URL(raw).origin);
    } catch {
      // ignore malformed env
    }
  }
  return Array.from(origins);
}

/**
 * Better Auth server instance.
 * - Email/password enabled now; phone OTP plugin is wired so the schema is
 *   "OTP-ready" — a real SMS provider is plugged into `sendOTP` later (T-1.4+).
 * - `role` is server-owned (`input: false`): users can never self-assign SELLER/ADMIN.
 */
export const auth = betterAuth({
  trustedOrigins: getTrustedOrigins(),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
    usePlural: true,
  }),
  session: {
    // Signed cookie cache avoids a DB round-trip on every SSR navigation (~1ms vs 50-300ms)
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: [...USER_ROLES],
        required: false,
        defaultValue: "BUYER",
        input: false,
      },
    },
  },
  plugins: [
    phoneNumber({
      sendOTP: async ({ phoneNumber: phone, code }) => {
        // TODO(T-1.4+): integrate an SMS gateway (e.g. local Myanmar SMS provider).
        if (process.env.NODE_ENV !== "production") {
          console.info(`[dev] OTP for ${phone}: ${code}`);
          return;
        }
        throw new Error("SMS provider not configured");
      },
    }),
    nextCookies(), // must be last
  ],
});

export type Session = typeof auth.$Infer.Session;

