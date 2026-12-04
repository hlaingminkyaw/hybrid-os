"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOut, useSession } from "@/lib/auth-client";

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function StorefrontNavbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user;
  const role = user?.role;
  const isSellerOrAdmin = role === "SELLER" || role === "ADMIN";
  const isAdmin = role === "ADMIN";

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  async function handleSignOut() {
    try {
      await signOut();
      setMobileOpen(false);
      toast.success("အကောင့်မှ ထွက်ပြီးပါပြီ။");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("အကောင့်မှ ထွက်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        {/* Left: Mobile menu + Brand */}
        <div className="flex items-center gap-2">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="မီနူးဖွင့်ရန်"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b px-4 py-4">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <Store className="size-5 text-primary" />
                  <span>Hybrid OS</span>
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="ပစ္စည်းရှာမည်..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </form>

                <nav className="flex flex-col gap-1">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                  >
                    ပင်မစာမျက်နှာ
                  </Link>
                  <Link
                    href="/#categories"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                  >
                    အမျိုးအစားများ
                  </Link>
                  {user && (
                    <Link
                      href="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      ကျွန်ုပ်၏ အော်ဒါများ
                    </Link>
                  )}
                  {isSellerOrAdmin && (
                    <Link
                      href="/seller"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      ရောင်းသူ Dashboard
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Admin Panel
                    </Link>
                  )}
                </nav>

                <Separator />

                {user ? (
                  <div className="space-y-3">
                    <div className="px-1">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <Badge variant="secondary" className="mt-1.5 text-[11px]">
                        {role}
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={handleSignOut}
                    >
                      <LogOut className="size-4" />
                      <span>အကောင့်ထွက်မည်</span>
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        အကောင့်ဝင်မည်
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full">ဆိုင်ဖွင့် / အကောင့်သစ်</Button>
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
          >
            <Store className="size-5 text-primary" />
            <span>Hybrid OS</span>
          </Link>
        </div>

        {/* Center: Desktop Search */}
        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-md flex-1 md:block"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="ပစ္စည်း သို့မဟုတ် ဆိုင်အမည် ရှာမည်..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </form>

        {/* Right: Quick links + Theme + Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/#categories"
            className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground lg:inline-block"
          >
            အမျိုးအစားများ
          </Link>

          <ThemeToggle />

          {isPending ? (
            <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2 px-2"
                    aria-label="အကောင့်မီနူး"
                  />
                }
              >
                <Avatar className="size-7">
                  <AvatarFallback className="text-xs">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
                  {user.name}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium text-foreground">
                        {user.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                      <Badge variant="secondary" className="mt-1 w-fit text-[10px]">
                        {role}
                      </Badge>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/orders")}
                  className="cursor-pointer"
                >
                  <Package className="size-4" />
                  <span>ကျွန်ုပ်၏ အော်ဒါများ</span>
                </DropdownMenuItem>
                {isSellerOrAdmin && (
                  <DropdownMenuItem
                    onClick={() => router.push("/seller")}
                    className="cursor-pointer"
                  >
                    <LayoutDashboard className="size-4" />
                    <span>ရောင်းသူ Dashboard</span>
                  </DropdownMenuItem>
                )}
                {isAdmin && (
                  <DropdownMenuItem
                    onClick={() => router.push("/admin")}
                    className="cursor-pointer"
                  >
                    <ShieldCheck className="size-4" />
                    <span>Admin Panel</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleSignOut}
                  className="cursor-pointer"
                >
                  <LogOut className="size-4" />
                  <span>အကောင့်ထွက်မည်</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <User className="size-4 sm:hidden" />
                  <span className="hidden sm:inline">အကောင့်ဝင်မည်</span>
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">ဆိုင်ဖွင့်မည်</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
