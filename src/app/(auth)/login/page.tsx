"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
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
import { signIn } from "@/lib/auth-client";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        toast.error(error.message || "အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။");
        setLoading(false);
        return;
      }

      toast.success("အကောင့်ဝင်ပြီးပါပြီ။");
      // Only allow same-origin relative redirects; full navigation ensures
      // freshly-set HttpOnly session cookies apply immediately without double-render.
      const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      window.location.assign(safeNext);
      return;
    } catch {
      toast.error("အကောင့်ဝင်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xl">အကောင့်ဝင်မည်</CardTitle>
          <Badge variant="secondary">Email / Password</Badge>
        </div>
        <CardDescription>
          ဝယ်ယူရန် သို့မဟုတ် သင့်ဆိုင်ကို စီမံရန် အကောင့်ဝင်ပါ။
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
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
            <Label htmlFor="password">စကားဝှက် (Password)</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <p className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            ဖုန်းနံပါတ် OTP ဖြင့် ဝင်ရောက်ခြင်း (Phone OTP Login) ကို မကြာမီ ထည့်သွင်းပေးပါမည်။
          </p>
        </CardContent>

        <CardFooter className="mt-4 flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "ဝင်နေသည်..." : "အကောင့်ဝင်မည်"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            အကောင့်မရှိသေးဘူးလား?{" "}
            <Link href="/register" className="font-medium text-foreground underline underline-offset-4">
              အကောင့်အသစ်ဖွင့်မည်
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Card className="h-80 animate-pulse" />}>
      <LoginForm />
    </Suspense>
  );
}
