import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">ဝင်ရောက်ခွင့် မရှိပါ (403)</CardTitle>
          <CardDescription>
            ဤစာမျက်နှာကို ကြည့်ရှုရန် သင့်အကောင့်တွင် လိုအပ်သော ခွင့်ပြုချက် မရှိပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          ရောင်းသူ (Seller) သို့မဟုတ် Admin အကောင့်ဖြင့် ဝင်ရောက်ထားကြောင်း စစ်ဆေးပါ။
        </CardContent>
        <CardFooter className="flex justify-center gap-3">
          <Link href="/">
            <Button variant="outline">ပင်မစာမျက်နှာ</Button>
          </Link>
          <Link href="/login">
            <Button>အခြားအကောင့်ဖြင့် ဝင်မည်</Button>
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
