/**
 * Formatting helpers for Myanmar locale.
 * All prices on the platform are stored as whole Kyats (integers) and
 * displayed as e.g. "15,000 MMK".
 */

const mmkNumberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** Format an amount in Kyats → "15,000 MMK". */
export function formatMMK(amount: number): string {
  if (!Number.isFinite(amount)) return "— MMK";
  return `${mmkNumberFormat.format(Math.round(amount))} MMK`;
}

const BURMESE_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"] as const;

/** Convert Burmese digits (၀-၉) in a string to ASCII digits (0-9). */
export function burmeseToAsciiDigits(input: string): string {
  return input.replace(/[၀-၉]/g, (d) => String(BURMESE_DIGITS.indexOf(d as (typeof BURMESE_DIGITS)[number])));
}

/**
 * Parse user-entered price text (may contain Burmese digits, commas, "MMK"/"ကျပ်")
 * into an integer Kyat amount. Returns null if no number found.
 */
export function parseMMK(input: string): number | null {
  const digits = burmeseToAsciiDigits(input).replace(/[^0-9]/g, "");
  if (!digits) return null;
  const value = Number.parseInt(digits, 10);
  return Number.isSafeInteger(value) ? value : null;
}
