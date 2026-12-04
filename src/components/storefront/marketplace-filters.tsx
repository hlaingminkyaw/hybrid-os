"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseMMK } from "@/lib/format";

interface MarketplaceFiltersProps {
  basePath: string;
  initialQ?: string;
  initialMin?: string;
  initialMax?: string;
  initialSort?: string;
  preserveCategory?: string;
}

const PRICE_PRESETS = [
  { label: "၁ သောင်းအောက်", max: "10000" },
  { label: "၃ သောင်းအောက်", max: "30000" },
  { label: "၅ သောင်းအောက်", max: "50000" },
];

export function MarketplaceFilters({
  basePath,
  initialQ = "",
  initialMin = "",
  initialMax = "",
  initialSort = "featured",
  preserveCategory,
}: MarketplaceFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const [sort, setSort] = useState(initialSort);

  function pushParams(overrides?: {
    q?: string;
    min?: string;
    max?: string;
    sort?: string;
  }) {
    const nextQ = (overrides?.q ?? q).trim();
    const nextMin = parseMMK(overrides?.min ?? min);
    const nextMax = parseMMK(overrides?.max ?? max);
    const nextSort = overrides?.sort ?? sort;

    const params = new URLSearchParams();
    if (preserveCategory) params.set("category", preserveCategory);
    if (nextQ) params.set("q", nextQ);
    if (nextMin !== null) params.set("min", String(nextMin));
    if (nextMax !== null) params.set("max", String(nextMax));
    if (nextSort && nextSort !== "featured") params.set("sort", nextSort);

    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pushParams();
  }

  function handleClear() {
    setQ("");
    setMin("");
    setMax("");
    setSort("featured");
    router.push(
      preserveCategory
        ? `${basePath}?category=${encodeURIComponent(preserveCategory)}`
        : basePath,
    );
  }

  const hasActiveFilters = Boolean(
    initialQ || initialMin || initialMax || (initialSort && initialSort !== "featured"),
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border bg-card p-3.5 sm:p-4"
    >
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="ပစ္စည်းအမည်၊ Tag သို့မဟုတ် ဆိုင်အမည်..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 md:col-span-4">
          <Input
            inputMode="numeric"
            placeholder="အနည်းဆုံး MMK"
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
          <Input
            inputMode="numeric"
            placeholder="အများဆုံး MMK"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </div>

        <div className="flex gap-2 md:col-span-3">
          <select
            aria-label="စီစဉ်ရန်"
            value={sort}
            onChange={(e) => {
              const val = e.target.value;
              setSort(val);
              pushParams({ sort: val });
            }}
            className="flex h-9 flex-1 rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring"
          >
            <option value="featured">အကြံပြု (Featured)</option>
            <option value="newest">အသစ်ဆုံး</option>
            <option value="price_asc">ဈေးအနည်းဆုံး → များ</option>
            <option value="price_desc">ဈေးအများဆုံး → နည်း</option>
          </select>

          <Button type="submit" size="sm" className="h-9 shrink-0 px-3">
            <SlidersHorizontal className="size-4" />
            <span className="hidden sm:inline">ရှာမည်</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">အမြန်ရွေး:</span>
          {PRICE_PRESETS.map((preset) => (
            <Button
              key={preset.max}
              type="button"
              variant={max === preset.max && !min ? "default" : "outline"}
              size="sm"
              className="h-7 rounded-full px-2.5 text-xs"
              onClick={() => {
                setMin("");
                setMax(preset.max);
                pushParams({ min: "", max: preset.max });
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground"
            onClick={handleClear}
          >
            <X className="size-3.5" />
            <span>Filter ဖယ်ရှားမည်</span>
          </Button>
        )}
      </div>
    </form>
  );
}
