import Link from "next/link";
import { Package, ShoppingBag, Sparkles, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SellerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          ရောင်းသူ Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          သင့် Online Shop ၏ ပစ္စည်းများ၊ အော်ဒါများနှင့် Boost အစီအစဉ်များကို ဤနေရာမှ စီမံနိုင်ပါသည်။
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Store className="size-4" /> ဆိုင် Profile
            </CardDescription>
            <CardTitle className="text-lg">မဖြည့်ရသေးပါ</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/seller/shop">
              <Button variant="outline" size="sm" className="w-full">
                ဆိုင်အချက်အလက် ဖြည့်မည်
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Package className="size-4" /> ပစ္စည်းစုစုပေါင်း
            </CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Phase 2 (T-2.3) တွင် ပစ္စည်းတင်နိုင်မည်
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShoppingBag className="size-4" /> အော်ဒါအသစ်များ
            </CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Phase 3 (T-3.2) တွင် စီမံနိုင်မည်
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Sparkles className="size-4" /> Direct Contact / Boost
            </CardDescription>
            <CardTitle className="text-lg">Free Plan</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Phase 3 (T-3.5) တွင် Upgrade လုပ်နိုင်မည်
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
