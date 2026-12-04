// Quick connectivity test for GEMINI_API_KEY: `node scripts/ai-check.mts`
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });

const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey) {
  console.error("✗ GEMINI_API_KEY is missing in .env.local");
  process.exit(1);
}

const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
  model,
)}:generateContent?key=${encodeURIComponent(apiKey)}`;

const prompt = `Generate a JSON object with keys "title", "description", "tags" (string[]), "suggestedPriceMmk" (number|null) for Myanmar Online Shop keywords: "ကုတ်အင်္ကျီ အမဲ ၂၅၀၀၀ free size". Return JSON only.`;

const started = performance.now();
const res = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  }),
});

const ms = Math.round(performance.now() - started);
const data = (await res.json()) as {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  error?: { message?: string };
};

if (!res.ok) {
  console.error(`✗ Gemini HTTP ${res.status}: ${data.error?.message ?? "unknown error"}`);
  process.exit(1);
}

const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
const parsed = JSON.parse(text) as {
  title?: string;
  tags?: string[];
  suggestedPriceMmk?: number | null;
};

console.log(`✓ Gemini (${model}) responded in ${ms}ms`);
console.log(`  Title: ${parsed.title}`);
console.log(`  Price: ${parsed.suggestedPriceMmk} MMK`);
console.log(`  Tags: ${(parsed.tags ?? []).join(", ")}`);
