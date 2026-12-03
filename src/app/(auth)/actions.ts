"use server";

import { normalizeMyanmarPhone } from "@/lib/phone";
import { userRepository } from "@/repositories/user.repository";
import {
  getCurrentSession,
  upgradeCurrentUserToSeller,
} from "@/services/auth.service";

export async function completeRegistrationAction(input: {
  accountType: "BUYER" | "SELLER";
  phone?: string;
}) {
  if (input.accountType === "SELLER") {
    return upgradeCurrentUserToSeller(input.phone);
  }

  // BUYER with optional phone number
  if (input.phone && input.phone.trim()) {
    const session = await getCurrentSession();
    if (!session) {
      return { ok: false as const, error: "အကောင့်ဝင်ရန် လိုအပ်ပါသည်။" };
    }
    const normalized = normalizeMyanmarPhone(input.phone);
    if (!normalized) {
      return {
        ok: false as const,
        error: "ဖုန်းနံပါတ် မှားယွင်းနေပါသည် (ဥပမာ 09xxxxxxxxx)။",
      };
    }
    try {
      await userRepository.updatePhoneNumber(session.user.id, normalized);
    } catch {
      return {
        ok: false as const,
        error: "ဤဖုန်းနံပါတ်ကို အခြားအကောင့်တွင် အသုံးပြုထားပြီးဖြစ်ပါသည်။",
      };
    }
  }

  return { ok: true as const };
}
