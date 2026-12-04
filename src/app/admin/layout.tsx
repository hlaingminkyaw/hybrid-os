import { Suspense, type ReactNode } from "react";

import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/layouts/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/services/auth.service";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { href: "/admin", label: "Admin ခြုံငုံ", icon: "dashboard", exact: true },
  { href: "/admin/payments", label: "ငွေလွှဲပြေစာ စစ်ဆေးရန်", icon: "payments" },
  { href: "/admin/shops", label: "ဆိုင်များ & Verified OS", icon: "store" },
  { href: "/admin/products", label: "ပစ္စည်းများ စစ်ဆေးရန်", icon: "shield" },
];

async function AdminLayoutGate({ children }: { children: ReactNode }) {
  const session = await requireRole(["ADMIN"], "/admin");

  return (
    <DashboardShell
      title="Admin Panel"
      badge="ADMIN"
      user={{
        name: session.user.name,
        email: session.user.email,
        role: String(session.user.role),
      }}
      navItems={ADMIN_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}

function AdminLoadingFallback() {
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

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}
