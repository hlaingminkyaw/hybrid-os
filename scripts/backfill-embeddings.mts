// Backfill Gemini 768-dim vector embeddings for products missing embeddings: `npm run db:embed`
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });

const dbUrl = process.env.DATABASE_URL;
const apiKey = process.env.GEMINI_API_KEY?.trim();

if (!dbUrl || !apiKey) {
  console.error("✗ DATABASE_URL and GEMINI_API_KEY are required in .env.local");
  process.exit(1);
}

const sql = neon(dbUrl);
const MODEL = "gemini-embedding-001";
const DIMS = 768;

const rows = await sql`
  select id, title, description, tags, price_mmk
  from products
  where embedding is null
`;

console.log(`Found ${rows.length} product(s) without embeddings.`);

let updated = 0;
for (const row of rows) {
  const tags = Array.isArray(row.tags) ? row.tags.join(", ") : "";
  const text = [
    String(row.title),
    row.description ? String(row.description) : "",
    tags ? `Tags: ${tags}` : "",
    `Price: ${row.price_mmk} MMK`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 2000);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:embedContent?key=${encodeURIComponent(
      apiKey,
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: `models/${MODEL}`,
        content: { parts: [{ text }] },
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: DIMS,
      }),
    },
  );

  if (!res.ok) {
    console.error(`  ✗ Failed for ${row.title}: HTTP ${res.status}`);
    continue;
  }

  const json = (await res.json()) as { embedding?: { values?: number[] } };
  const values = json.embedding?.values;
  if (!Array.isArray(values) || values.length !== DIMS) {
    console.error(`  ✗ Unexpected vector shape for ${row.title}`);
    continue;
  }

  const vectorLiteral = `[${values.join(",")}]`;
  await sql`
    update products
    set embedding = ${vectorLiteral}::vector
    where id = ${row.id}
  `;
  updated += 1;
  console.log(`  ✓ Embedded (${updated}/${rows.length}): ${row.title}`);
}

console.log(`✓ Backfill complete (${updated} embedded).`);
