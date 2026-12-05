import { z } from "zod";

/**
 * Zod schema for non-negative integer beneficiary counts (nullable/optional).
 * Rejects text, units, negative values, and decimals.
 */
export const beneficiaryCountSchema = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val, ctx) => {
    if (val === undefined || val === null || val === "") return null;
    if (typeof val === "number") {
      if (!Number.isFinite(val) || !Number.isInteger(val) || val < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Total penerima manfaat harus berupa bilangan bulat nonnegatif (0 atau lebih)",
        });
        return z.NEVER;
      }
      return val;
    }
    const trimmed = val.trim();
    if (!/^\d+$/.test(trimmed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Total penerima manfaat hanya boleh diisi angka bilangan bulat tanpa teks atau satuan",
      });
      return z.NEVER;
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Total penerima manfaat tidak valid",
      });
      return z.NEVER;
    }
    return parsed;
  })
  .optional()
  .nullable();

/**
 * Resolves total beneficiary count using the explicit numeric column first,
 * and falling back to summing numeric tokens in legacy description text.
 */
export function resolveBeneficiariesTotal(
  explicitCount: number | null | undefined,
  legacyText?: string | null
): number {
  if (typeof explicitCount === "number" && !isNaN(explicitCount) && explicitCount >= 0) {
    return Math.round(explicitCount);
  }
  if (!legacyText) return 0;
  const matches = legacyText.match(/\d+(?:[.,]\d{3})*/g);
  if (!matches) return 0;
  return matches.reduce((sum, token) => {
    const normalized = token.replace(/[.,]/g, "");
    const num = parseInt(normalized, 10);
    return sum + (isNaN(num) ? 0 : num);
  }, 0);
}
