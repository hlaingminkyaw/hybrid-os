"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { saveShopProfileAction } from "@/app/seller/shop/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Textarea } from "@/components/ui/textarea";
import { MYANMAR_REGIONS } from "@/lib/myanmar-locations";
import type { UpsertShopInput } from "@/services/shop.service";

export interface ShopFormInitialData {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  logoUrl: string | null;
  region: string | null;
  township: string | null;
  phone: string | null;
  viberPhone: string | null;
  messengerUrl: string | null;
  isVerified: boolean;
  directContactActive: boolean;
}

export function ShopProfileForm({
  initialShop,
}: {
  initialShop: ShopFormInitialData | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(initialShop?.name ?? "");
  const [bio, setBio] = useState(initialShop?.bio ?? "");
  const [logoUrl, setLogoUrl] = useState(initialShop?.logoUrl ?? "");
  const [region, setRegion] = useState(initialShop?.region ?? "Yangon");
  const [township, setTownship] = useState(initialShop?.township ?? "");
  const [phone, setPhone] = useState(initialShop?.phone ?? "");
  const [viberPhone, setViberPhone] = useState(initialShop?.viberPhone ?? "");
  const [messengerUrl, setMessengerUrl] = useState(
    initialShop?.messengerUrl ?? "",
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof UpsertShopInput, string>>
  >({});

  const selectedRegion = MYANMAR_REGIONS.find((r) => r.value === region);
  const townshipSuggestions = selectedRegion?.townships ?? [];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const res = await saveShopProfileAction({
        name,
        bio,
        logoUrl,
        region,
        township,
        phone,
        viberPhone,
        messengerUrl,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }

      toast.success(
        initialShop
          ? "ဆိုင်အချက်အလက်ကို သိမ်းဆည်းပြီးပါပြီ။"
          : "သင့် Online Shop ကို အောင်မြင်စွာ ဖန်တီးပြီးပါပြီ။",
      );
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header / Onboarding Status */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold">
              {initialShop ? "ဆိုင် Profile ပြင်ဆင်ရန်" : "သင့် Online Shop ဖွင့်မည်"}
            </h1>
            {initialShop?.isVerified && (
              <Badge className="gap-1">
                <CheckCircle2 className="size-3.5" /> Verified OS
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {initialShop
              ? "ဝယ်သူများ မြင်တွေ့မည့် ဆိုင်အမည်၊ တည်နေရာနှင့် ဆက်သွယ်ရန် link များကို စီမံပါ။"
              : "ပစ္စည်းများ မတင်မီ သင့် Online Shop ၏ အခြေခံအချက်အလက်များကို ဖြည့်သွင်းပါ။"}
          </p>
        </div>

        {initialShop && (
          <Link href={`/shops/${initialShop.slug}`} target="_blank">
            <Button type="button" variant="outline" size="sm">
              <ExternalLink className="size-4" />
              <span>ဆိုင်စာမျက်နှာ ကြည့်ရန်</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Card 1: Basic Shop Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="size-4 text-primary" />
            <span>ဆိုင်အခြေခံအချက်အလက်</span>
          </CardTitle>
          <CardDescription>
            မြန်မာဘာသာ သို့မဟုတ် အင်္ဂလိပ်ဘာသာဖြင့် ဖြည့်သွင်းနိုင်ပါသည်။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 border">
              {logoUrl ? <AvatarImage src={logoUrl} alt={name || "Shop"} /> : null}
              <AvatarFallback className="text-lg font-semibold">
                {name.trim().slice(0, 2).toUpperCase() || "OS"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="logoUrl">ဆိုင် Logo URL (ရွေးချယ်ထည့်နိုင်)</Label>
              <Input
                id="logoUrl"
                type="url"
                placeholder="https://example.com/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
              />
              {fieldErrors.logoUrl ? (
                <p className="text-xs text-destructive">{fieldErrors.logoUrl}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  ပုံတိုက်ရိုက် Upload လုပ်ခြင်းကို T-2.2 တွင် ထပ်မံချိတ်ဆက်ပေးပါမည်။
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">ဆိုင်အမည် *</Label>
            <Input
              id="name"
              required
              minLength={2}
              maxLength={80}
              placeholder="ဥပမာ — Mya Fashion / မြ ဖက်ရှင်"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {fieldErrors.name && (
              <p className="text-xs text-destructive">{fieldErrors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">ဆိုင်မိတ်ဆက် (Bio)</Label>
            <Textarea
              id="bio"
              rows={3}
              maxLength={500}
              placeholder="ရောင်းချသော ပစ္စည်းအမျိုးအစား၊ ပို့ဆောင်ရေးနှင့် ဆိုင်ဖွင့်ချိန်များ..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{fieldErrors.bio ? (
                <span className="text-destructive">{fieldErrors.bio}</span>
              ) : (
                "ဝယ်သူများ ယုံကြည်မှုတိုးစေရန် အတိုချုပ် ရေးသားပါ"
              )}</span>
              <span>{bio.length}/500</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Location */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MapPin className="size-4 text-primary" />
            <span>တည်နေရာ / မြို့နယ်</span>
          </CardTitle>
          <CardDescription>
            ဝယ်သူများ ပို့ဆောင်ခ ခန့်မှန်းနိုင်ရန် ဆိုင်တည်ရှိရာ မြို့နယ်ကို ဖြည့်ပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="region">တိုင်းဒေသကြီး / ပြည်နယ် *</Label>
            <select
              id="region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {MYANMAR_REGIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {fieldErrors.region && (
              <p className="text-xs text-destructive">{fieldErrors.region}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="township">မြို့နယ် *</Label>
            <Input
              id="township"
              required
              list="township-suggestions"
              placeholder="ဥပမာ — Hlaing (လှိုင်)"
              value={township}
              onChange={(e) => setTownship(e.target.value)}
            />
            <datalist id="township-suggestions">
              {townshipSuggestions.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
            {fieldErrors.township && (
              <p className="text-xs text-destructive">{fieldErrors.township}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Direct Contact Links (Flow B) */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="size-4 text-primary" />
              <span>တိုက်ရိုက်ဆက်သွယ်ရန် Link များ (Direct Contact)</span>
            </CardTitle>
            <Badge variant={initialShop?.directContactActive ? "default" : "secondary"}>
              {initialShop?.directContactActive
                ? "Direct Contact ဖွင့်ထားပြီး"
                : "Monthly Plan ဖြင့် ဖွင့်နိုင်မည်"}
            </Badge>
          </div>
          <CardDescription>
            Messenger, Viber နှင့် ဖုန်းနံပါတ်များကို ကြိုတင်ဖြည့်ထားနိုင်ပါသည်။
            Direct Contact Plan ဖွင့်လိုက်သည်နှင့် သင့်ပစ္စည်းတိုင်းတွင် ခလုတ်များ အလိုအလျောက် ပေါ်လာပါမည်။
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="flex items-center gap-1.5">
              <Phone className="size-3.5" /> ဆိုင်ဖုန်းနံပါတ်
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="09xxxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {fieldErrors.phone && (
              <p className="text-xs text-destructive">{fieldErrors.phone}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="viberPhone">Viber ဖုန်းနံပါတ်</Label>
            <Input
              id="viberPhone"
              type="tel"
              placeholder="09xxxxxxxxx"
              value={viberPhone}
              onChange={(e) => setViberPhone(e.target.value)}
            />
            {fieldErrors.viberPhone && (
              <p className="text-xs text-destructive">
                {fieldErrors.viberPhone}
              </p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="messengerUrl">
              Facebook Messenger Link (သို့မဟုတ် Page Username)
            </Label>
            <Input
              id="messengerUrl"
              placeholder="https://m.me/yourshopname သို့မဟုတ် yourshopname"
              value={messengerUrl}
              onChange={(e) => setMessengerUrl(e.target.value)}
            />
            {fieldErrors.messengerUrl && (
              <p className="text-xs text-destructive">
                {fieldErrors.messengerUrl}
              </p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "သိမ်းဆည်းနေသည်..."
              : initialShop
                ? "အပြောင်းအလဲ သိမ်းဆည်းမည်"
                : "ဆိုင်ဖွင့်မည်"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
