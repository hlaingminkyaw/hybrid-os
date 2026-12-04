import { NextResponse } from "next/server";

import { getCurrentSession, hasRole } from "@/services/auth.service";
import { uploadService } from "@/services/upload.service";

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
      { error: "ပုံတင်ရန် ရောင်းသူ (Seller) ခွင့်ပြုချက် လိုအပ်ပါသည်။" },
      { status: 403 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "products");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "ပုံဖိုင် မတွေ့ပါ။" },
        { status: 400 },
      );
    }

    if (!uploadService.isValidFolder(folderRaw)) {
      return NextResponse.json(
        { error: "Upload folder မမှန်ကန်ပါ။" },
        { status: 400 },
      );
    }

    const result = await uploadService.uploadImage(file, folderRaw);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "ပုံတင်ရာတွင် အမှားဖြစ်ပွားပါသည်။";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
