import Link from "next/link";
import { Store } from "lucide-react";

export function StorefrontFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-base font-bold"
          >
            <Store className="size-4 text-primary" />
            <span>Hybrid OS</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            မြန်မာနိုင်ငံရှိ အသေးစားနှင့် အလတ်စား Online Shop များအတွက်
            မြန်ဆန်ပေါ့ပါးသော Hybrid Marketplace။
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">လမ်းညွှန်</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-foreground">
                ပစ္စည်းများ ကြည့်ရှုရန်
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-foreground">
                Online Shop ဆိုင်ဖွင့်မည်
              </Link>
            </li>
            <li>
              <Link href="/seller" className="hover:text-foreground">
                ရောင်းသူ Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">ငွေပေးချေမှုနှင့် ငွေကြေး</h3>
          <p className="text-sm text-muted-foreground">
            ဈေးနှုန်းအားလုံးကို မြန်မာကျပ်ငွေ (MMK) ဖြင့် ဖော်ပြထားပါသည်။
            KBZPay · WavePay · MMQR ငွေလွှဲပြေစာ စစ်ဆေးမှုကို ပံ့ပိုးပါသည်။
          </p>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 Hybrid OS Marketplace. All rights reserved.</p>
          <p>Myanmar Multi-Vendor Marketplace · Built for fast mobile access</p>
        </div>
      </div>
    </footer>
  );
}
