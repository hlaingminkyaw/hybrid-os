import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth, type Session, type UserRole } from "@/lib/auth";
import { normalizeMyanmarPhone } from "@/lib/phone";
import { userRepository } from "@/repositories/user.repository";

export type AuthSession = Session;

/**
 * Fetch the active Better Auth session for the current request.
 * Must be called inside a dynamic request boundary (e.g. inside <Suspense>
 * when `cacheComponents` is enabled, or inside a Route Handler / Server Action).
 */
export async function getCurrentSession(): Promise<AuthSession | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session ?? null;
}

export function hasRole(role: string | null | undefined, allowed: readonly UserRole[]): boolean {
  if (!role) return false;
  return allowed.includes(role as UserRole);
}

/**
 * Require any logged-in user; redirects to `/login` otherwise.
 */
export async function requireAuth(nextPath?: string): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    const target = nextPath
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";
    redirect(target);
  }
  return session;
}

/**
 * Require a logged-in user whose role is in `allowedRoles`.
 * Redirects to `/login` if unauthenticated, or `/unauthorized` if forbidden.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[],
  nextPath?: string,
): Promise<AuthSession> {
  const session = await requireAuth(nextPath);
  if (!hasRole(session.user.role, allowedRoles)) {
    redirect("/unauthorized");
  }
  return session;
}

/**
 * Controlled role transition: BUYER -> SELLER.
 * Never allows self-assigning ADMIN.
 */
export async function upgradeCurrentUserToSeller(phoneRaw?: string) {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false as const, error: "အကောင့်ဝင်ရန် လိုအပ်ပါသည်။" };
  }

  const currentRole = session.user.role as UserRole;
  if (currentRole === "BUYER") {
    await userRepository.updateRole(session.user.id, "SELLER");
  }

  if (phoneRaw && phoneRaw.trim()) {
    const normalized = normalizeMyanmarPhone(phoneRaw);
    if (!normalized) {
      return {
        ok: false as const,
        error: "ဖုန်းနံပါတ် မှားယွင်းနေပါသည် (ဥပမာ 09xxxxxxxxx)။",
      };
    }
    try {
      await userRepository.updatePhoneNumber(session.user.id, normalized);
    } catch {
      return {
        ok: false as const,
        error: "ဤဖုန်းနံပါတ်ကို အခြားအကောင့်တွင် အသုံးပြုထားပြီးဖြစ်ပါသည်။",
      };
    }
  }

  return { ok: true as const };
}
