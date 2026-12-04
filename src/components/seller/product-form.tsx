"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImageIcon, Layers, Tag } from "lucide-react";
import { toast } from "sonner";

import {
  createProductAction,
  updateProductAction,
} from "@/app/seller/products/actions";
import {
  AiListingHelper,
  type AiGeneratedFields,
} from "@/components/seller/ai-listing-helper";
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
import { ImageUploader } from "@/components/ui/image-uploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatMMK, parseMMK } from "@/lib/format";
import {
  HYBRID_MODE_META,
  HYBRID_MODE_VALUES,
  STOCK_STATUS_LABELS,
  STOCK_STATUS_VALUES,
  type HybridMode,
  type StockStatus,
} from "@/lib/product-constants";
import type { UpsertProductInput } from "@/services/product.service";

export interface CategoryOption {
  id: string;
  nameMm: string;
  nameEn: string;
}

export interface ProductFormInitialData {
  id: string;
  title: string;
  description: string | null;
  priceMmk: number;
  categoryId: string | null;
  stockStatus: StockStatus;
  images: string[];
  tags: string[];
  hybridMode: HybridMode;
  isPublished: boolean;
}

export function ProductForm({
  categories,
  initialProduct,
  directContactActive,
}: {
  categories: CategoryOption[];
  initialProduct?: ProductFormInitialData;
  directContactActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(initialProduct);

  const [title, setTitle] = useState(initialProduct?.title ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [priceInput, setPriceInput] = useState(
    initialProduct ? String(initialProduct.priceMmk) : "",
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? "",
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    initialProduct?.stockStatus ?? "IN_STOCK",
  );
  const [images, setImages] = useState<string[]>(initialProduct?.images ?? []);
  const [tagsInput, setTagsInput] = useState(
    initialProduct?.tags.join(", ") ?? "",
  );
  const [hybridMode, setHybridMode] = useState<HybridMode>(
    initialProduct?.hybridMode ?? "IN_PLATFORM",
  );
  const [isPublished, setIsPublished] = useState(
    initialProduct?.isPublished ?? true,
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof UpsertProductInput, string>>
  >({});

  const parsedPrice = parseMMK(priceInput);

  function handleApplyAiListing(generated: AiGeneratedFields) {
    setTitle(generated.title);
    setDescription(generated.description);
    setTagsInput(generated.tags.join(", "));
    if (generated.suggestedPriceMmk !== null) {
      setPriceInput(String(generated.suggestedPriceMmk));
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});

    const payload: UpsertProductInput = {
      title,
      description,
      priceInput,
      categoryId: categoryId || null,
      stockStatus,
      images,
      tagsInput,
      hybridMode,
      isPublished,
    };

    startTransition(async () => {
      const res = isEdit && initialProduct
        ? await updateProductAction(initialProduct.id, payload)
        : await createProductAction(payload);

      if (!res.ok) {
        setFieldErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }

      toast.success(
        isEdit
          ? "ပစ္စည်းအချက်အလက် ပြင်ဆင်ပြီးပါပြီ။"
          : "ပစ္စည်းအသစ် တင်ပြီးပါပြီ။",
      );
      router.push("/seller/products");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/seller/products"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>ပစ္စည်းစာရင်းသို့ ပြန်သွားမည်</span>
          </Link>
          <h1 className="font-heading text-2xl font-bold">
            {isEdit ? "ပစ္စည်းပြင်ဆင်ရန်" : "ပစ္စည်းအသစ်တင်မည်"}
          </h1>
        </div>
      </div>

      {/* AI Listing Helper (T-4.2) */}
      <AiListingHelper onApply={handleApplyAiListing} />

      {/* Basic Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Tag className="size-4 text-primary" />
            <span>ပစ္စည်းအချက်အလက်</span>
          </CardTitle>
          <CardDescription>
            မြန်မာလို သို့မဟုတ် အင်္ဂလိပ်လို ရှင်းလင်းစွာ ဖြည့်သွင်းပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">ပစ္စည်းအမည် (Title) *</Label>
            <Input
              id="title"
              required
              minLength={2}
              maxLength={140}
              placeholder="ဥပမာ — ကုတ်အင်္ကျီ အမဲ (Free Size)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {fieldErrors.title && (
              <p className="text-xs text-destructive">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="priceInput">ဈေးနှုန်း (MMK) *</Label>
              <Input
                id="priceInput"
                required
                inputMode="numeric"
                placeholder="ဥပမာ — 25000 သို့မဟုတ် ၂၅၀၀၀"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
              />
              {fieldErrors.priceInput ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.priceInput}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  ပြသမည့်ပုံစံ:{" "}
                  <span className="font-medium text-foreground">
                    {parsedPrice !== null ? formatMMK(parsedPrice) : "— MMK"}
                  </span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="categoryId">အမျိုးအစား (Category)</Label>
              <select
                id="categoryId"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <option value="">အမျိုးအစား ရွေးချယ်ပါ</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameMm} ({cat.nameEn})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stockStatus">Stock အခြေအနေ *</Label>
              <select
                id="stockStatus"
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {STOCK_STATUS_VALUES.map((status) => (
                  <option key={status} value={status}>
                    {STOCK_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tagsInput">ရှာဖွေရန် Tag များ (ကော်မာခံ၍ ရေးပါ)</Label>
              <Input
                id="tagsInput"
                placeholder="ဥပမာ — coat, free size, winter, ကုတ်အင်္ကျီ"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">ပစ္စည်းအသေးစိတ် ဖော်ပြချက်</Label>
            <Textarea
              id="description"
              rows={5}
              maxLength={3000}
              placeholder="အရွယ်အစား၊ အသား၊ အရောင်၊ ပို့ဆောင်ရေး အချက်အလက်များ..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {fieldErrors.description && (
                  <span className="text-destructive">
                    {fieldErrors.description}
                  </span>
                )}
              </span>
              <span>{description.length}/3000</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ImageIcon className="size-4 text-primary" />
            <span>ပစ္စည်းပုံများ</span>
          </CardTitle>
          <CardDescription>
            ပထမဆုံးပုံကို အဓိက Cover ပုံအဖြစ် ပြသပါမည် (အများဆုံး ၅ ပုံ)။
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImageUploader
            folder="products"
            maxFiles={5}
            maxDimension={1200}
            label="ပစ္စည်းပုံ ထည့်မည်"
            value={images}
            onChange={setImages}
          />
          {fieldErrors.images && (
            <p className="mt-2 text-xs text-destructive">{fieldErrors.images}</p>
          )}
        </CardContent>
      </Card>

      {/* Hybrid Mode & Visibility */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="size-4 text-primary" />
              <span>ရောင်းချမှုပုံစံ (Hybrid Mode)</span>
            </CardTitle>
            <Badge variant={directContactActive ? "default" : "secondary"}>
              {directContactActive
                ? "Direct Contact Plan ဖွင့်ထားပြီး"
                : "Free Plan (Flow A)"}
            </Badge>
          </div>
          <CardDescription>
            ဝယ်သူများက ပစ္စည်းစာမျက်နှာတွင် မည်သို့ ဆက်သွယ်မှာယူနိုင်မည်ကို ရွေးချယ်ပါ။
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {HYBRID_MODE_VALUES.map((mode) => {
              const meta = HYBRID_MODE_META[mode];
              const selected = hybridMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setHybridMode(mode)}
                  className={`rounded-lg border p-3 text-left transition ${
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <div className="text-sm font-semibold">{meta.label}</div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </div>

          {!directContactActive && hybridMode !== "IN_PLATFORM" && (
            <p className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              မှတ်ချက် — Direct Contact ခလုတ်များ (Messenger/Viber/Phone) သည်
              Monthly Plan ဖွင့်ပြီးမှသာ ဝယ်သူများထံ ပေါ်လာပါမည်။ Plan မဖွင့်ရသေးခင်
              Website အော်ဒါခလုတ်ဖြင့် ဆက်လက်လက်ခံပေးပါမည်။
            </p>
          )}

          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            <span>Marketplace တွင် ချက်ချင်း ဖော်ပြမည် (Published)</span>
          </label>
        </CardContent>

        <CardFooter className="flex items-center justify-end gap-2 border-t pt-4">
          <Link href="/seller/products">
            <Button type="button" variant="outline">
              မလုပ်တော့ပါ
            </Button>
          </Link>
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "သိမ်းဆည်းနေသည်..."
              : isEdit
                ? "ပြင်ဆင်မှု သိမ်းဆည်းမည်"
                : "ပစ္စည်းတင်မည်"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
