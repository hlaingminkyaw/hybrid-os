"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatMMK } from "@/lib/format";

interface QuotaInfo {
  usedToday: number;
  dailyLimit: number;
  remaining: number;
  tier: "FREE" | "PAID" | "ADMIN";
}

export interface AiGeneratedFields {
  title: string;
  description: string;
  tags: string[];
  suggestedPriceMmk: number | null;
}

export function AiListingHelper({
  onApply,
}: {
  onApply: (generated: AiGeneratedFields) => void;
}) {
  const [keywords, setKeywords] = useState("");
  const [loading, setLoading] = useState(false);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/ai/listing-helper")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { quota?: QuotaInfo } | null) => {
        if (active && json?.quota) {
          setQuota(json.quota);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleGenerate() {
    const trimmed = keywords.trim();
    if (trimmed.length < 3) {
      toast.error(
        "ပစ္စည်းအကြောင်း အနည်းဆုံး ၃ လုံး ရိုက်ထည့်ပါ (ဥပမာ — ကုတ်အင်္ကျီ အမဲ ၂၅၀၀၀ free size)",
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/listing-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords: trimmed }),
      });

      const json = (await res.json()) as {
        data?: AiGeneratedFields;
        quota?: QuotaInfo;
        error?: string;
      };

      if (json.quota) {
        setQuota(json.quota);
      }

      if (!res.ok || !json.data) {
        toast.error(json.error || "AI ဖြင့် ရေးသားရာတွင် အမှားဖြစ်ပွားပါသည်။");
        return;
      }

      onApply(json.data);
      const priceHint = json.data.suggestedPriceMmk
        ? ` · ဈေးနှုန်း ${formatMMK(json.data.suggestedPriceMmk)}`
        : "";
      toast.success(
        `AI က ခေါင်းစဉ်၊ ဖော်ပြချက်နှင့် Tag များ ဖြည့်ပေးပြီးပါပြီ${priceHint}`,
      );
    } catch {
      toast.error("ကွန်ရက်ချိတ်ဆက်မှု မအောင်မြင်ပါ။ ထပ်မံကြိုးစားပါ။");
    } finally {
      setLoading(false);
    }
  }

  const exhausted = quota !== null && quota.remaining <= 0;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            <span>AI Listing Helper</span>
          </CardTitle>
          {quota && (
            <Badge variant={exhausted ? "destructive" : "secondary"}>
              ယနေ့ ကျန်ရှိ: {quota.remaining} / {quota.dailyLimit}
            </Badge>
          )}
        </div>
        <CardDescription>
          ပစ္စည်းအကြောင်း အတိုချုပ် ရိုက်ထည့်ရုံဖြင့် AI က မြန်မာ/အင်္ဂလိပ် ခေါင်းစဉ်၊
          ဖော်ပြချက်နှင့် ရှာဖွေရန် Tag များကို အလိုအလျောက် ရေးပေးပါမည်။
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="ဥပမာ — ကုတ်အင်္ကျီ အမဲ ၂၅၀၀၀ free size"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleGenerate();
            }
          }}
          disabled={loading || exhausted}
          className="bg-background"
        />
        <Button
          type="button"
          onClick={handleGenerate}
          disabled={loading || exhausted}
          className="shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>AI ရေးနေသည်...</span>
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              <span>AI ဖြင့် ရေးပေးမည်</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
