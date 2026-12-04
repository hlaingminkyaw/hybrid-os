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
   */
  async answerProductFaq(params: {
    productSlug: string;
    question: string;
    userId: string | null;
  }): Promise<
    | { ok: true; answer: string; model: string }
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

    const prompt = `You are a friendly, helpful Myanmar Online Shop AI assistant answering a buyer's question on a product page.
Rules:
- Reply ONLY in clear, natural, polite Burmese Unicode (with English product terms where natural).
- Write 2 to 3 complete, helpful sentences — never stop mid-sentence.
- Use the real Product and Shop context below (price in MMK, stock status, description, shop location).
- For payment questions: explain that buyers can submit an order via "Website မှ မှာယူမည်" and confirm payment (KBZPay, WavePay, MMQR, or Cash on Delivery depending on township) directly with ${shop.name}.
- For delivery questions: mention the shop is located in ${[shop.township, shop.region].filter(Boolean).join(", ") || "Myanmar"} and exact delivery fee/timing will be confirmed by ${shop.name} once ordered.
- For size/details not explicitly stated in the description: politely note the available details and suggest leaving a note in "Website မှ မှာယူမည်"${directUnlocked ? " or contacting the shop directly via Messenger/Viber/Phone" : ""}.

Product Context:
- Title: ${product.title}
- Price: ${formatMMK(product.priceMmk)}
- Stock Status: ${STOCK_STATUS_LABELS[product.stockStatus]}
- Description: ${product.description || "Not provided"}
- Tags: ${product.tags.join(", ") || "None"}

Shop Context:
- Shop Name: ${shop.name}
- Location: ${[shop.township, shop.region].filter(Boolean).join(", ") || "Myanmar"}
- Shop Bio: ${shop.bio || "Not provided"}
- Verified OS: ${shop.isVerified ? "Yes" : "No"}

Buyer's Question: "${question}"`;

    try {
      const result = await callGemini(prompt, {
        json: false,
        temperature: 0.4,
        maxOutputTokens: 1024,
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

      return { ok: true, answer: result.text, model: result.model };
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
