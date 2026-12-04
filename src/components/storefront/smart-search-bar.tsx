"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EXAMPLE_QUERIES = [
  "၃ သောင်းအောက် မွေးနေ့လက်ဆောင်",
  "မီးပျက်ချိန်သုံးဖို့ ၄ သောင်းအောက်",
  "၂ သောင်းအောက် အသားအရေ Skincare",
];

export function SmartSearchBar({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function runSmartSearch(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      router.push("/");
      return;
    }
    router.push(`/?smart=${encodeURIComponent(trimmed)}`);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    runSmartSearch(query);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <Sparkles className="size-4 text-primary" />
          <span>AI မြန်မာ Smart Search</span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          သဘာဝ မြန်မာစကားဖြင့် ရှာဖွေနိုင်ပါသည်
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="smart-search-input"
          name="smart"
          type="search"
          placeholder="ဥပမာ — ၃ သောင်းအောက် မွေးနေ့လက်ဆောင်"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-background"
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1 shrink-0 sm:flex-initial">
            <Sparkles className="size-4" />
            <span>AI ဖြင့် ရှာမည်</span>
          </Button>
          {initialQuery && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Smart Search ဖယ်ရှားရန်"
              onClick={() => {
                setQuery("");
                router.push("/");
              }}
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">စမ်းရှာကြည့်:</span>
        {EXAMPLE_QUERIES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setQuery(ex);
              runSmartSearch(ex);
            }}
            className="rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            {ex}
          </button>
        ))}
      </div>
    </form>
  );
}
