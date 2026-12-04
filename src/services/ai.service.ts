import "server-only";

import { formatMMK, parseMMK } from "@/lib/format";
import { STOCK_STATUS_LABELS } from "@/lib/product-constants";
import { aiUsageRepository } from "@/repositories/ai-usage.repository";
import { productRepository } from "@/repositories/product.repository";
import { shopRepository } from "@/repositories/shop.repository";
import { isDirectContactActive } from "@/services/shop.service";

export const AI_DAILY_QUOTA = {
  FREE_SELLER: 5,
  PAID_SELLER: 30,
  ADMIN: 100,
} as const;

export interface AiQuotaStatus {
  usedToday: number;
  dailyLimit: number;
  remaining: number;
  tier: "FREE" | "PAID" | "ADMIN";
}

export interface GeneratedProductListing {
  title: string;
  description: string;
  tags: string[];
  suggestedPriceMmk: number | null;
}

/**
 * Returns the UTC timestamp corresponding to 00:00:00 today in Myanmar Time (UTC+06:30).
 */
function getStartOfMyanmarDayUtc(now = new Date()): Date {
  const offsetMs = (6 * 60 + 30) * 60 * 1000;
  const mmNow = new Date(now.getTime() + offsetMs);
  const startOfMmDay = Date.UTC(
    mmNow.getUTCFullYear(),
    mmNow.getUTCMonth(),
    mmNow.getUTCDate(),
    0,
    0,
    0,
    0,
  );
  return new Date(startOfMmDay - offsetMs);
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string; thought?: boolean }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };
  error?: {
    message?: string;
    code?: number;
  };
}

async function callGemini(
  prompt: string,
  options: { json?: boolean; temperature?: number; maxOutputTokens?: number } = {},
): Promise<{
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY မထည့်ရသေးပါ။ .env.local တွင် GEMINI_API_KEY ထည့်သွင်းပေးပါ။",
    );
  }

  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = configuredModel
    ? [configuredModel]
    : ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"];

  let lastError = "AI ဝန်ဆောင်မှု ချိတ်ဆက်ရာတွင် အမှားဖြစ်ပွားပါသည်။";

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const generationConfig: Record<string, unknown> = {
      temperature: options.temperature ?? 0.5,
      maxOutputTokens: options.maxOutputTokens ?? 1024,
    };
    if (options.json) {
      generationConfig.responseMimeType = "application/json";
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as GeminiResponse;

    if (!response.ok) {
      lastError = data.error?.message || `Gemini API HTTP ${response.status}`;
      // If model not found (404), try next fallback model
      if (response.status === 404) {
        continue;
      }
      throw new Error(lastError);
    }

    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();

    if (!text) {
      throw new Error("AI မှ အဖြေပြန်မလာပါ။ ထပ်မံကြိုးစားကြည့်ပါ။");
    }

    return {
      text,
      model,
      inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
    };
  }

  throw new Error(lastError);
}

function parseListingJson(rawText: string): GeneratedProductListing {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as {
    title?: unknown;
    description?: unknown;
    tags?: unknown;
    suggestedPriceMmk?: unknown;
  };

  const title =
    typeof parsed.title === "string" ? parsed.title.trim().slice(0, 140) : "";
  const description =
    typeof parsed.description === "string"
      ? parsed.description.trim().slice(0, 2500)
      : "";

  const tags = Array.isArray(parsed.tags)
    ? parsed.tags
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  let suggestedPriceMmk: number | null = null;
  if (typeof parsed.suggestedPriceMmk === "number" && Number.isFinite(parsed.suggestedPriceMmk)) {
    const rounded = Math.round(parsed.suggestedPriceMmk);
    if (rounded >= 0 && rounded <= 1_000_000_000) {
      suggestedPriceMmk = rounded;
    }
  } else if (typeof parsed.suggestedPriceMmk === "string") {
    suggestedPriceMmk = parseMMK(parsed.suggestedPriceMmk);
  }

  if (!title || !description) {
    throw new Error("AI မှ ပစ္စည်းအချက်အလက် အပြည့်အစုံ မထုတ်ပေးနိုင်ပါ။");
  }

  return { title, description, tags, suggestedPriceMmk };
}

function tryInstantFaqAnswer(params: {
  question: string;
  productTitle: string;
  priceMmk: number;
  stockStatus: keyof typeof STOCK_STATUS_LABELS;
  shopName: string;
  shopLocation: string;
  directUnlocked: boolean;
}): string | null {
  const q = params.question.toLowerCase();
  const orderHint = params.directUnlocked
    ? `"Website မှ မှာယူမည်" ခလုတ် သို့မဟုတ် Direct Contact (Messenger / Viber / ဖုန်း)`
    : `"Website မှ မှာယူမည်" ခလုတ်`;

  // 1. Payment questions (0 tokens)
  if (
    /ငွေပေးချေ|ငွေရှင်း|payment|kpay|kbz|wave|mmqr|cod|cash on delivery|ဘယ်လိုရှင်း/.test(
      q,
    )
  ) {
    return `မင်္ဂလာပါ။ "${params.productTitle}" (${formatMMK(params.priceMmk)}) ကို ${orderHint} မှတဆင့် မှာယူနိုင်ပြီး KBZPay / WavePay / MMQR သို့မဟုတ် မြို့နယ်အလိုက် အိမ်အရောက်ငွေချေ (COD) ကို ${params.shopName} ဆိုင်မှ အတည်ပြုပေးပါမည်။`;
  }

  // 2. Delivery / shipping / shop location questions (0 tokens)
  if (
    /ပို့ဆောင်|ပို့ခ|delivery|deli|shipping|ဆိုင်ဘယ်နား|ဘယ်မြို့|တည်နေရာ/.test(
      q,
    )
  ) {
    return `မင်္ဂလာပါ။ ${params.shopName} ဆိုင်သည် ${params.shopLocation} တွင် တည်ရှိပါသည်။ ပို့ဆောင်ခနှင့် ပို့ဆောင်မည့်ရက်ကို ${orderHint} မှတဆင့် မြို့နယ်ထည့်သွင်း မှာယူပြီးသည်နှင့် ဆိုင်မှ တိုက်ရိုက်အတည်ပြုပေးပါမည်။`;
  }

  // 3. Stock / availability questions (0 tokens)
  if (/လက်ရှိရှိ|ရှိသေးလား|stock|ကုန်ပြီလား|in stock|preorder|ကြိုမှာ/.test(q)) {
    const statusText = STOCK_STATUS_LABELS[params.stockStatus];
    if (params.stockStatus === "OUT_OF_STOCK") {
      return `မင်္ဂလာပါ။ "${params.productTitle}" သည် လက်ရှိတွင် ${statusText} ဖြစ်နေပါသည်။ နောက်ထပ် ပစ္စည်းဝင်မည့်အချိန်ကို ဆိုင်ထံ မေးမြန်းနိုင်ပါသည်။`;
    }
    return `မင်္ဂလာပါ။ "${params.productTitle}" (${formatMMK(params.priceMmk)}) သည် လက်ရှိတွင် ${statusText} ဖြစ်ပါသည်။ ${orderHint} မှ ချက်ချင်း မှာယူနိုင်ပါသည်။`;
  }

  // 4. Pure price questions (0 tokens)
  if (
    /ဈေးနှုန်း|ဘယ်လောက်|price|mmk|ကျပ်/.test(q) &&
    !/size|အရွယ်|အရောင်|color|အသား|material/.test(q)
  ) {
    return `မင်္ဂလာပါ။ "${params.productTitle}" ၏ ဈေးနှုန်းမှာ ${formatMMK(params.priceMmk)} ဖြစ်ပါသည်။ ${orderHint} မှတဆင့် မှာယူနိုင်ပါသည်။`;
  }

  return null;
}

export const aiService = {
  async getListingHelperQuota(
    userId: string,
    role: string,
  ): Promise<{ quota: AiQuotaStatus; shopId: string | null }> {
    const shop = await shopRepository.findByOwnerId(userId);

    let tier: AiQuotaStatus["tier"] = "FREE";
    let dailyLimit: number = AI_DAILY_QUOTA.FREE_SELLER;

    if (role === "ADMIN") {
      tier = "ADMIN";
      dailyLimit = AI_DAILY_QUOTA.ADMIN;
    } else if (shop && isDirectContactActive(shop)) {
      tier = "PAID";
      dailyLimit = AI_DAILY_QUOTA.PAID_SELLER;
    }

    const startOfDay = getStartOfMyanmarDayUtc();
    const usedToday = await aiUsageRepository.countSince(
      userId,
      "LISTING_HELPER",
      startOfDay,
    );

    return {
      shopId: shop?.id ?? null,
      quota: {
        usedToday,
        dailyLimit,
        remaining: Math.max(0, dailyLimit - usedToday),
        tier,
      },
    };
  },

  async generateProductListing(params: {
    userId: string;
    role: string;
    keywords: string;
  }): Promise<
    | {
        ok: true;
        data: GeneratedProductListing;
        quota: AiQuotaStatus;
        model: string;
      }
    | { ok: false; error: string; status: number; quota?: AiQuotaStatus }
  > {
    const keywords = params.keywords.trim();
    if (keywords.length < 3 || keywords.length > 300) {
      return {
        ok: false,
        status: 400,
        error:
          "ပစ္စည်းအကြောင်း စကားလုံး အနည်းဆုံး ၃ လုံး ထည့်သွင်းပါ (ဥပမာ — ကုတ်အင်္ကျီ အမဲ ၂၅၀၀၀ free size)။",
      };
    }

    const { quota, shopId } = await this.getListingHelperQuota(
      params.userId,
      params.role,
    );

    if (quota.remaining <= 0) {
      return {
        ok: false,
        status: 429,
        error: `ယနေ့အတွက် AI အသုံးပြုခွင့် (${quota.dailyLimit} ကြိမ်) ပြည့်သွားပါပြီ။ မနက်ဖြန်တွင် ထပ်မံအသုံးပြုနိုင်ပါသည် (သို့မဟုတ် Direct Contact Plan ဖြင့် တစ်နေ့ ၃၀ ကြိမ်အထိ တိုးမြှင့်နိုင်ပါသည်)။`,
        quota,
      };
    }

    const prompt = `You are an expert e-commerce copywriter for Myanmar Online Shops (OS).
Given short seller keywords (which may mix Burmese Unicode, Burmese digits, and English), generate a clean, trustworthy product listing in JSON format.

Seller keywords: "${keywords}"

Return ONLY a valid JSON object with these exact keys:
- "title": string (clean, natural Burmese + English title, max 80 chars, no emojis spam)
- "description": string (engaging, polite Myanmar OS-style description in natural Burmese Unicode with 3-5 short bullet points covering highlights, size/details if mentioned, and friendly order call-to-action)
- "tags": string[] (6 to 8 relevant search keywords mixing Burmese and English, lowercase English)
- "suggestedPriceMmk": number | null (integer Kyat amount if a price is mentioned like "25000" or "၂၅၀၀၀" or "2.5 သောင်း" -> 25000, otherwise null)`;

    try {
      const result = await callGemini(prompt, { json: true, temperature: 0.5 });
      const listing = parseListingJson(result.text);

      await aiUsageRepository.logUsage({
        userId: params.userId,
        shopId,
        feature: "LISTING_HELPER",
        model: result.model,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
      });

      const updatedQuota: AiQuotaStatus = {
        ...quota,
        usedToday: quota.usedToday + 1,
        remaining: Math.max(0, quota.remaining - 1),
      };

      return {
        ok: true,
        data: listing,
        quota: updatedQuota,
        model: result.model,
      };
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "AI Listing ဖန်တီးရာတွင် အမှားဖြစ်ပွားပါသည်။";
      return { ok: false, status: 502, error: message, quota };
    }
  },

  /**
   * AI Auto-Reply / FAQ Assistant for buyer questions on a Product Detail Page (T-6.2).
   * Uses zero-token instant answers for common FAQs (stock, price, payment, delivery)
   * and only calls Gemini for custom product-specific questions.
   */
  async answerProductFaq(params: {
    productSlug: string;
    question: string;
    userId: string | null;
  }): Promise<
    | { ok: true; answer: string; model: string; source: "instant" | "ai" }
    | { ok: false; error: string; status: number }
  > {
    const question = params.question.trim();
    if (question.length < 2 || question.length > 250) {
      return {
        ok: false,
        status: 400,
        error: "မေးခွန်းကို စာလုံး ၂ လုံးမှ ၂၅၀ လုံးအတွင်း ရေးသားပါ။",
      };
    }

    const detail = await productRepository.findPublicBySlug(params.productSlug);
    if (!detail) {
      return {
        ok: false,
        status: 404,
        error: "ပစ္စည်းအချက်အလက် မတွေ့ပါ။",
      };
    }

    const { product, shop } = detail;
    const directUnlocked = isDirectContactActive(shop);
    const shopLocation =
      [shop.township, shop.region].filter(Boolean).join(", ") || "Myanmar";

    // Zero-token fast path for the most common Myanmar buyer FAQs
    const instantAnswer = tryInstantFaqAnswer({
      question,
      productTitle: product.title,
      priceMmk: product.priceMmk,
      stockStatus: product.stockStatus,
      shopName: shop.name,
      shopLocation,
      directUnlocked,
    });

    if (instantAnswer) {
      return {
        ok: true,
        answer: instantAnswer,
        model: "instant-faq",
        source: "instant",
      };
    }

    if (params.userId) {
      const usedToday = await aiUsageRepository.countSince(
        params.userId,
        "AUTO_REPLY",
        getStartOfMyanmarDayUtc(),
      );
      if (usedToday >= 25) {
        return {
          ok: false,
          status: 429,
          error: "ယနေ့အတွက် AI မေးမြန်းခွင့် ပြည့်သွားပါပြီ။ မနက်ဖြန်တွင် ထပ်မံမေးမြန်းနိုင်ပါသည်။",
        };
      }
    }

    const prompt = `Myanmar OS assistant. Reply in 2 polite, complete Burmese sentences (no markdown).
Product: ${product.title} | ${formatMMK(product.priceMmk)} | ${STOCK_STATUS_LABELS[product.stockStatus]}
Details: ${(product.description || "None").slice(0, 400)}
Shop: ${shop.name} (${shopLocation})
If info isn't in Details, politely tell buyer to confirm via "Website မှ မှာယူမည်"${directUnlocked ? " or Direct Contact" : ""}.
Q: "${question}"`;

    try {
      const result = await callGemini(prompt, {
        json: false,
        temperature: 0.3,
        maxOutputTokens: 350,
      });

      if (params.userId) {
        await aiUsageRepository.logUsage({
          userId: params.userId,
          shopId: shop.id,
          feature: "AUTO_REPLY",
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
        });
      }

      return {
        ok: true,
        answer: result.text,
        model: result.model,
        source: "ai",
      };
    } catch (err) {
      return {
        ok: false,
        status: 502,
        error:
          err instanceof Error
            ? err.message
            : "AI ပြန်ကြားရာတွင် အမှားဖြစ်ပွားပါသည်။",
      };
    }
  },
};
