import { NextResponse } from "next/server";

import { aiService } from "@/services/ai.service";
import { getCurrentSession } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      productSlug?: unknown;
      question?: unknown;
    };

    const productSlug =
      typeof body.productSlug === "string" ? body.productSlug.trim() : "";
    const question =
      typeof body.question === "string" ? body.question.trim() : "";

    if (!productSlug) {
      return NextResponse.json(
        { error: "Product slug လိုအပ်ပါသည်။" },
        { status: 400 },
      );
    }

    const session = await getCurrentSession();
    const result = await aiService.answerProductFaq({
      productSlug,
      question,
      userId: session?.user.id ?? null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }

    return NextResponse.json({
      answer: result.answer,
      model: result.model,
      source: result.source,
    });
  } catch {
    return NextResponse.json(
      { error: "AI မေးမြန်းမှု မအောင်မြင်ပါ။" },
      { status: 500 },
    );
  }
}
