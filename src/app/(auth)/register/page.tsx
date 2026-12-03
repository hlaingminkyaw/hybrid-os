"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

import { completeRegistrationAction } from "../actions";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"BUYER" | "SELLER">("BUYER");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        toast.error(error.message || "အကောင့်ဖွင့်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
        return;
      }

      const completion = await completeRegistrationAction({
        accountType,
        phone: phone.trim() || undefined,
      });

      if (!completion.ok) {
        toast.warning(completion.error);
      } else {
        toast.success("အကောင့်ဖွင့်ပြီးပါပြီ။");
      }

      router.push(accountType === "SELLER" ? "/seller" : "/");
      router.refresh();
    } catch {
      toast.error("အကောင့်ဖွင့်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">အကောင့်အသစ်ဖွင့်မည်</CardTitle>
        <CardDescription>
          ဝယ်သူ သို့မဟုတ် Online Shop ရောင်းသူအဖြစ် စတင်အသုံးပြုနိုင်ပါသည်။
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAccountType("BUYER")}
              className={`rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                accountType === "BUYER"
                  ? "border-primary bg-primary/5 font-medium"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <div>ဝယ်သူ (Buyer)</div>
              <div className="text-xs text-muted-foreground">ပစ္စည်းဝယ်ယူရန်</div>
            </button>
            <button
              type="button"
              onClick={() => setAccountType("SELLER")}
              className={`rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                accountType === "SELLER"
                  ? "border-primary bg-primary/5 font-medium"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <div>ရောင်းသူ (OS Seller)</div>
              <div className="text-xs text-muted-foreground">ဆိုင်ဖွင့်ရောင်းချရန်</div>
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">အမည်</Label>
            <Input
              id="name"
              required
              autoComplete="name"
              placeholder="ဥပမာ — မောင်မောင်"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">အီးမေးလ် (Email)</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">ဖုန်းနံပါတ် (ရွေးချယ်ထည့်နိုင် — Phone OTP-ready)</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="09xxxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">စကားဝှက် (အနည်းဆုံး ၈ လုံး)</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </CardContent>

        <CardFooter className="mt-4 flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "ဖွင့်နေသည်..." : "အကောင့်ဖွင့်မည်"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            အကောင့်ရှိပြီးသားလား?{" "}
            <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
              အကောင့်ဝင်မည်
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
