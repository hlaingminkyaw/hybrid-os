// Idempotent seed for baseline Myanmar marketplace categories: `npm run db:seed`
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const sql = neon(url);

const defaultCategories = [
  { nameEn: "Fashion & Apparel", nameMm: "ဖက်ရှင်နှင့် အဝတ်အထည်", slug: "fashion", icon: "shirt", sortOrder: 1 },
  { nameEn: "Beauty & Skincare", nameMm: "အလှကုန်နှင့် အသားအရေ", slug: "beauty", icon: "sparkles", sortOrder: 2 },
  { nameEn: "Electronics & Gadgets", nameMm: "အီလက်ထရောနစ်နှင့် ဖုန်းပစ္စည်း", slug: "electronics", icon: "smartphone", sortOrder: 3 },
  { nameEn: "Food & Snacks", nameMm: "အစားအသောက်နှင့် မုန့်များ", slug: "food", icon: "utensils", sortOrder: 4 },
  { nameEn: "Home & Living", nameMm: "အိမ်သုံးပစ္စည်း", slug: "home-living", icon: "home", sortOrder: 5 },
  { nameEn: "Mom & Baby", nameMm: "မေမေနှင့် ကလေး", slug: "mom-baby", icon: "baby", sortOrder: 6 },
  { nameEn: "Bags & Accessories", nameMm: "အိတ်နှင့် အသုံးအဆောင်", slug: "accessories", icon: "shopping-bag", sortOrder: 7 },
  { nameEn: "Other", nameMm: "အခြား", slug: "other", icon: "grid", sortOrder: 99 },
];

for (const c of defaultCategories) {
  await sql`
    insert into categories (name_en, name_mm, slug, icon, sort_order)
    values (${c.nameEn}, ${c.nameMm}, ${c.slug}, ${c.icon}, ${c.sortOrder})
    on conflict (slug) do nothing
  `;
}

const [{ count }] = await sql`select count(*)::int as count from categories`;
const tables = await sql`
  select table_name
  from information_schema.tables
  where table_schema = 'public'
  order by table_name
`;

console.log(`✓ Seeded categories (${count} total)`);
console.log(`✓ Public tables (${tables.length}): ${tables.map((t) => t.table_name).join(", ")}`);
