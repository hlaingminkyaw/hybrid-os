import { Suspense, type ReactNode } from "react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/layouts/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";

const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/seller", label: "ခြုံငုံကြည့်ရှုရန်", icon: "dashboard", exact: true },
  { href: "/seller/shop", label: "ဆိုင် Profile", icon: "store" },
  { href: "/seller/products", label: "ပစ္စည်းများ", icon: "package" },
  { href: "/seller/orders", label: "အော်ဒါများ", icon: "orders" },
  { href: "/seller/analytics", label: "Analytics", icon: "analytics" },
  { href: "/seller/upgrade", label: "Upgrade & Boost", icon: "upgrade" },
];

async function SellerLayoutGate({ children }: { children: ReactNode }) {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller");

  return (
    <DashboardShell
      title="Seller Studio"
      badge="OS"
      user={{
        name: session.user.name,
        email: session.user.email,
        role: String(session.user.role),
      }}
      navItems={SELLER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}

function DashboardLoadingFallback() {
  return (
    <div className="flex min-h-screen w-full">
      <div className="hidden w-64 border-r p-4 md:block">
        <Skeleton className="mb-6 h-8 w-36" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="flex-1 p-6">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <SellerLayoutGate>{children}</SellerLayoutGate>
    </Suspense>
  );
}
