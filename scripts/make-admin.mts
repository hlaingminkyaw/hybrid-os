// Promote an existing user to ADMIN role: `npm run user:make-admin -- admin@example.com`
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run user:make-admin -- <email>");
  process.exit(1);
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const sql = neon(url);
const updated = await sql`
  update users
  set role = 'ADMIN', updated_at = now()
  where lower(email) = ${email}
  returning id, name, email, role
`;

if (updated.length === 0) {
  console.error(`✗ No user found with email: ${email}`);
  process.exit(1);
}

console.log(`✓ Promoted ${updated[0].name} (${updated[0].email}) to ${updated[0].role}`);
