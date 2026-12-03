import { burmeseToAsciiDigits } from "./format";

/**
 * Normalize Myanmar phone numbers to E.164 format (+959...).
 * Accepts: "09791234567", "+959791234567", "959791234567", "၀၉၇၉၁၂၃၄၅၆၇"
 * Returns null if the input doesn't look like a valid Myanmar mobile number.
 */
export function normalizeMyanmarPhone(raw: string): string | null {
  const cleaned = burmeseToAsciiDigits(raw).replace(/[\s\-()]/g, "");
  if (!cleaned) return null;

  let local = cleaned;
  if (local.startsWith("+95")) {
    local = local.slice(3);
  } else if (local.startsWith("95")) {
    local = local.slice(2);
  } else if (local.startsWith("0")) {
    local = local.slice(1);
  }

  // Myanmar mobile numbers start with 9 and have 8–10 digits total (e.g. 9xxxxxxxx or 9xxxxxxxxx)
  if (!/^9\d{7,9}$/.test(local)) {
    return null;
  }

  return `+95${local}`;
}
