import crypto from "node:crypto";

/**
 * Turn an English or Burmese name into a clean URL-safe slug.
 * If the input has no ASCII letters/digits (e.g. purely Burmese text),
 * falls back to `<prefix>-<6 hex chars>`.
 */
export function createBaseSlug(input: string, fallbackPrefix = "shop"): string {
  const ascii = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  if (ascii.length >= 2) {
    return ascii;
  }

  return `${fallbackPrefix}-${crypto.randomBytes(3).toString("hex")}`;
}

export function appendShortSuffix(base: string): string {
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${base}-${suffix}`;
}
