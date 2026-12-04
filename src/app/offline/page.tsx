import Link from "next/link";
import { WifiOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-muted">
            <WifiOff className="size-6 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl">
            အင်တာနက် ချိတ်ဆက်မှု ပြတ်တောက်နေပါသည်
          </CardTitle>
          <CardDescription>
            အင်တာနက် ပြန်လည်ချိတ်ဆက်ပြီးနောက် စာမျက်နှာကို ပြန်ဖွင့်ကြည့်ပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Hybrid OS Marketplace (PWA Mode)
        </CardContent>
        <CardFooter className="justify-center">
          <Link href="/">
            <Button>ပြန်လည်ကြိုးစားမည်</Button>
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
