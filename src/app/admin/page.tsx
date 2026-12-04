import { CreditCard, ShieldCheck, Store } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-muted-foreground">
          KBZPay / WavePay / MMQR ငွေလွှဲပြေစာ အတည်ပြုခြင်းနှင့် ဆိုင်စစ်ဆေးမှုများကို ဤနေရာမှ စီမံနိုင်ပါသည်။
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <CreditCard className="size-4" /> စစ်ဆေးရန် ငွေလွှဲပြေစာများ
            </CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Phase 3 (T-3.6) တွင် Approve / Reject လုပ်နိုင်မည်
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Store className="size-4" /> Online Shops
            </CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Phase 5 (T-5.2) တွင် Verified OS Badge ပေးနိုင်မည်
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <ShieldCheck className="size-4" /> Moderation
            </CardDescription>
            <CardTitle className="text-lg">အသင့်ဖြစ်ပြီ</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Admin role ဖြင့်သာ ဝင်ရောက်နိုင်သည်
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
