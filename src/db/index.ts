import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Add it to .env.local (see .env.example).");
}

/**
 * Drizzle client over Neon's HTTP driver — fast, stateless, ideal for serverless.
 * Use `db.batch([...])` when several writes must succeed or fail together.
 * Import ONLY from server code (repositories/services); `server-only` enforces this.
 */
export const db = drizzle({
  client: neon(databaseUrl),
  schema,
  casing: "snake_case",
});

export type Database = typeof db;
