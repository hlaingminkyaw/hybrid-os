import { NextResponse } from "next/server";

import { aiService } from "@/services/ai.service";
import { getCurrentSession, hasRole } from "@/services/auth.service";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "အကောင့်ဝင်ရန် လိုအပ်ပါသည်။" },
      { status: 401 },
    );
  }

  if (!hasRole(session.user.role, ["SELLER", "ADMIN"])) {
    return NextResponse.json(
      { error: "ရောင်းသူ (Seller) ခွင့်ပြုချက် လိုအပ်ပါသည်။" },
      { status: 403 },
    );
  }

  const { quota } = await aiService.getListingHelperQuota(
    session.user.id,
    String(session.user.role),
  );

  return NextResponse.json({ quota });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "အကောင့်ဝင်ရန် လိုအပ်ပါသည်။" },
      { status: 401 },
    );
  }

  if (!hasRole(session.user.role, ["SELLER", "ADMIN"])) {
    return NextResponse.json(
      { error: "AI Listing Helper ကို ရောင်းသူ (Seller) များသာ အသုံးပြုနိုင်ပါသည်။" },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      keywords?: unknown;
    };
    const keywords = typeof body.keywords === "string" ? body.keywords : "";

    const result = await aiService.generateProductListing({
      userId: session.user.id,
      role: String(session.user.role),
      keywords,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, quota: result.quota },
        { status: result.status },
      );
    }

    return NextResponse.json({
      data: result.data,
      quota: result.quota,
      model: result.model,
    });
  } catch {
    return NextResponse.json(
      { error: "AI တောင်းဆိုမှု မအောင်မြင်ပါ။" },
      { status: 500 },
    );
  }
}
