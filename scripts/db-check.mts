// Connectivity check for Neon: `npm run db:check`
// Runs with plain Node (type stripping), independent of Next.js.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const sql = neon(url);
const started = performance.now();
try {
  const [row] = await sql`select version() as version, current_database() as db, now() as now`;
  const ms = Math.round(performance.now() - started);
  console.log(`✓ Connected to "${row.db}" in ${ms}ms`);
  console.log(`  ${String(row.version).split(" on ")[0]}`);
  // Burmese UTF-8 round-trip check
  const [mm] = await sql`select ${"မင်္ဂလာပါ"}::text as text`;
  console.log(`  UTF-8 round-trip: ${mm.text === "မင်္ဂလာပါ" ? "OK" : "MISMATCH"} (${mm.text})`);
} catch (err) {
  console.error("✗ Connection failed:", err instanceof Error ? err.message : err);
  process.exit(1);
}
