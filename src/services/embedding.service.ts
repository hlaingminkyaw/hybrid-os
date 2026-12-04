import "server-only";

import { burmeseToAsciiDigits } from "@/lib/format";

export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = 768;

export interface ParsedSmartQuery {
  originalQuery: string;
  semanticQuery: string;
  minPriceMmk?: number;
  maxPriceMmk?: number;
}

/**
 * Parse natural Myanmar / English price expressions out of a query:
 * - "၃ သောင်းအောက် မွေးနေ့လက်ဆောင်" -> maxPriceMmk: 30000
 * - "၂.၅ သောင်းအောက် ဖိနပ်" -> maxPriceMmk: 25000
 * - "၅ ထောင်အောက် မုန့်" -> maxPriceMmk: 5000
 * - "၁ သိန်းအောက် နာရီ" -> maxPriceMmk: 100000
 * - "under 30000 gift" / "30000 အောက်" -> maxPriceMmk: 30000
 * - "၂ သောင်းအထက်" / "above 20000" -> minPriceMmk: 20000
 */
export function parseBurmeseSmartQuery(raw: string): ParsedSmartQuery {
  const originalQuery = raw.trim();
  const normalized = burmeseToAsciiDigits(originalQuery).replace(/,/g, "");

  let maxPriceMmk: number | undefined;
  let minPriceMmk: number | undefined;
  let cleaned = normalized;

  const multiplier = (unit?: string): number => {
    if (!unit) return 1;
    if (unit.includes("သိန်း")) return 100_000;
    if (unit.includes("သောင်း")) return 10_000;
    if (unit.includes("ထောင်")) return 1_000;
    if (unit.toLowerCase() === "k") return 1_000;
    return 1;
  };

  // Burmese "... အောက်" (under / below)
  const mmUnder = cleaned.match(
    /(\d+(?:\.\d+)?)\s*(သိန်း|သောင်း|ထောင်|ကျပ်|mmk|k)?\s*အောက်/i,
  );
  if (mmUnder) {
    const val = Math.round(Number(mmUnder[1]) * multiplier(mmUnder[2]));
    if (Number.isFinite(val) && val > 0) {
      maxPriceMmk = val;
      cleaned = cleaned.replace(mmUnder[0], " ");
    }
  }

  // English "under / below / max <num>"
  if (maxPriceMmk === undefined) {
    const enUnder = cleaned.match(
      /(?:under|below|less than|max)\s*(\d+(?:\.\d+)?)\s*(k|mmk)?/i,
    );
    if (enUnder) {
      const val = Math.round(Number(enUnder[1]) * multiplier(enUnder[2]));
      if (Number.isFinite(val) && val > 0) {
        maxPriceMmk = val;
        cleaned = cleaned.replace(enUnder[0], " ");
      }
    }
  }

  // Burmese "... အထက်" (above / over)
  const mmOver = cleaned.match(
    /(\d+(?:\.\d+)?)\s*(သိန်း|သောင်း|ထောင်|ကျပ်|mmk|k)?\s*အထက်/i,
  );
  if (mmOver) {
    const val = Math.round(Number(mmOver[1]) * multiplier(mmOver[2]));
    if (Number.isFinite(val) && val > 0) {
      minPriceMmk = val;
      cleaned = cleaned.replace(mmOver[0], " ");
    }
  }

  // English "above / over / min <num>"
  if (minPriceMmk === undefined) {
    const enOver = cleaned.match(
      /(?:above|over|min)\s*(\d+(?:\.\d+)?)\s*(k|mmk)?/i,
    );
    if (enOver) {
      const val = Math.round(Number(enOver[1]) * multiplier(enOver[2]));
      if (Number.isFinite(val) && val > 0) {
        minPriceMmk = val;
        cleaned = cleaned.replace(enOver[0], " ");
      }
    }
  }

  const semanticQuery = cleaned.replace(/\s+/g, " ").trim() || originalQuery;

  return {
    originalQuery,
    semanticQuery,
    minPriceMmk,
    maxPriceMmk,
  };
}

export function buildProductEmbeddingText(product: {
  title: string;
  description?: string | null;
  tags?: string[] | null;
  priceMmk: number;
}): string {
  const parts = [
    product.title,
    product.description ?? "",
    product.tags?.length ? `Tags: ${product.tags.join(", ")}` : "",
    `Price: ${product.priceMmk} MMK`,
  ].filter(Boolean);

  return parts.join("\n").slice(0, 2000);
}

export async function generateEmbedding(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
): Promise<number[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !text.trim()) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${EMBEDDING_MODEL}:embedContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: `models/${EMBEDDING_MODEL}`,
        content: { parts: [{ text: text.trim().slice(0, 2000) }] },
        taskType,
        outputDimensionality: EMBEDDING_DIMENSIONS,
      }),
    });

    if (!res.ok) return null;

    const json = (await res.json()) as {
      embedding?: { values?: number[] };
    };
    const values = json.embedding?.values;
    if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS) {
      return null;
    }

    return values;
  } catch {
    return null;
  }
}
