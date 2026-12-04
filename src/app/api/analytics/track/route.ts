import { NextResponse } from "next/server";

import { analyticsService } from "@/services/analytics.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      productSlug?: unknown;
      eventType?: unknown;
      channel?: unknown;
    };

    const productSlug =
      typeof body.productSlug === "string" ? body.productSlug.trim() : "";
    const eventType =
      body.eventType === "PRODUCT_VIEW" ||
      body.eventType === "DIRECT_CONTACT_CLICK"
        ? body.eventType
        : null;
    const channel = typeof body.channel === "string" ? body.channel : undefined;

    if (!productSlug || !eventType) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await analyticsService.trackProductEvent({
      productSlug,
      eventType,
      channel,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
