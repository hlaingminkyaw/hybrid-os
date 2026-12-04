import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";

import { db } from "@/db";

export async function GET() {
  const started = performance.now();
  try {
    await db.execute(sql`select 1 as ok`);
    const latencyMs = Math.round(performance.now() - started);
    return NextResponse.json({
      status: "ok",
      database: "connected",
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database check failed",
      },
      { status: 503 },
    );
  }
}
