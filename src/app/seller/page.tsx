import { Suspense } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/services/auth.service";

async function SellerDashboardContent() {
  const session = await requireRole(["SELLER", "ADMIN"], "/seller");

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="secondary">Role: {session.user.role}</Badge>
          <h1 className="mt-2 font-heading text-2xl font-bold">
            ရောင်းသူ Dashboard (Seller)
          </h1>
          <p className="text-sm text-muted-foreground">
            မင်္ဂလာပါ {session.user.name} ({session.user.email})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="outline" size="sm">
              Marketplace
            </Button>
          </Link>
          <SignOutButton />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ဆိုင်စီမံခန့်ခွဲမှု</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Sidebar layout ကို T-1.5 တွင် ထည့်သွင်းပြီး ဆိုင် Profile နှင့် ပစ္စည်းတင်ခြင်းများကို Phase 2 တွင် ဆက်လက်တည်ဆောက်ပါမည်။
        </CardContent>
      </Card>
    </main>
  );
}

export default function SellerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">ဖွင့်နေသည်...</div>}>
      <SellerDashboardContent />
    </Suspense>
  );
}
