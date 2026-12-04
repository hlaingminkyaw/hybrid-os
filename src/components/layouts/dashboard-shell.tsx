"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export type DashboardIconName =
  | "dashboard"
  | "store"
  | "package"
  | "orders"
  | "analytics"
  | "upgrade"
  | "payments"
  | "shield";

const ICON_MAP: Record<DashboardIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  store: Store,
  package: Package,
  orders: ShoppingBag,
  analytics: BarChart3,
  upgrade: Sparkles,
  payments: CreditCard,
  shield: ShieldCheck,
};

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: DashboardIconName;
  exact?: boolean;
}

interface DashboardShellProps {
  title: string;
  badge: string;
  user: {
    name: string;
    email: string;
    role: string;
  };
  navItems: DashboardNavItem[];
  children: ReactNode;
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  title,
  badge,
  user,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarFooter = (
    <div className="space-y-3 border-t p-4">
      <div className="space-y-0.5">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        <Badge variant="secondary" className="mt-1 text-[10px]">
          {user.role}
        </Badge>
      </div>
      <div className="flex flex-col gap-2">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <Button variant="ghost" size="sm" className="w-full justify-start">
            <ArrowLeft className="size-4" />
            <span>Marketplace သို့ ပြန်သွားမည်</span>
          </Button>
        </Link>
        <SignOutButton className="w-full justify-start" />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/20">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-background md:flex">
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-base font-bold"
          >
            <Store className="size-5 text-primary" />
            <span>{title}</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Badge variant="outline" className="text-[10px]">
              {badge}
            </Badge>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <NavList items={navItems} pathname={pathname} />
        </div>

        {sidebarFooter}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Sidebar ဖွင့်ရန်"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col p-0">
                <SheetHeader className="border-b px-4 py-4">
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <Store className="size-5 text-primary" />
                    <span>{title}</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-3">
                  <NavList
                    items={navItems}
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                {sidebarFooter}
              </SheetContent>
            </Sheet>
            <span className="font-heading text-sm font-bold">{title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Badge variant="outline" className="text-[10px]">
              {badge}
            </Badge>
          </div>
        </header>

        <Separator className="hidden" />

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
