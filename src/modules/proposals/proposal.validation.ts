import { z } from "zod";
import { proposalStatusEnum } from "@/db/schema/proposals";
import { beneficiaryCountSchema } from "@/common/utils/beneficiaries";

export const createProposalSchema = z.object({
  opportunityId: z.string().uuid("ID Opportunity tidak valid"),
  title: z
    .string()
    .min(3, "Judul proposal minimal 3 karakter")
    .max(255, "Judul proposal maksimal 255 karakter"),
  summary: z
    .string()
    .min(10, "Ringkasan teknis proposal minimal 10 karakter"),
  proposedBudget: z
    .union([z.number(), z.string()])
    .transform((val) => {
      if (typeof val === "number") return val.toString();
      const cleaned = val.replace(/[^\d.]/g, "");
      return cleaned || "0";
    })
    .refine((val) => parseFloat(val) > 0, "Anggaran yang diajukan harus lebih dari 0"),
  durationMonths: z
    .number()
    .int("Durasi harus bilangan bulat bulan")
    .min(1, "Durasi minimal 1 bulan")
    .max(60, "Durasi maksimal 60 bulan")
    .optional()
    .nullable(),
  targetBeneficiariesCount: beneficiaryCountSchema,
  targetBeneficiaries: z
    .string()
    .max(255, "Target penerima manfaat maksimal 255 karakter")
    .optional()
    .nullable(),
  documentUrl: z.string().optional().nullable().or(z.literal("")),
});

export const updateProposalSchema = z.object({
  title: z
    .string()
    .min(3, "Judul proposal minimal 3 karakter")
    .max(255, "Judul proposal maksimal 255 karakter")
    .optional(),
  summary: z
    .string()
    .min(10, "Ringkasan teknis proposal minimal 10 karakter")
    .optional(),
  proposedBudget: z
    .union([z.number(), z.string()])
    .transform((val) => {
      if (typeof val === "number") return val.toString();
      const cleaned = val.replace(/[^\d.]/g, "");
      return cleaned || "0";
    })
    .refine((val) => parseFloat(val) > 0, "Anggaran yang diajukan harus lebih dari 0")
    .optional(),
  durationMonths: z
    .number()
    .int("Durasi harus bilangan bulat bulan")
    .min(1, "Durasi minimal 1 bulan")
    .max(60, "Durasi maksimal 60 bulan")
    .optional()
    .nullable(),
  targetBeneficiariesCount: beneficiaryCountSchema,
  targetBeneficiaries: z
    .string()
    .max(255, "Target penerima manfaat maksimal 255 karakter")
    .optional()
    .nullable(),
  documentUrl: z.string().optional().nullable().or(z.literal("")),
});

export const reviewProposalSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "REVISION_REQUESTED", "ACCEPTED", "REJECTED"], {
    message: "Status peninjauan harus UNDER_REVIEW, REVISION_REQUESTED, ACCEPTED, atau REJECTED",
  }),
  feedback: z.string().max(2000, "Catatan feedback maksimal 2000 karakter").optional().nullable(),
});

export const optimizeProposalSchema = z.object({
  opportunityId: z.string().uuid("ID Opportunity tidak valid"),
  proposalId: z.string().uuid("ID Proposal tidak valid").optional().nullable(),
  title: z
    .string()
    .min(1, "Judul proposal wajib diisi")
    .max(255, "Judul proposal maksimal 255 karakter"),
  summary: z.string().min(1, "Ringkasan teknis proposal wajib diisi"),
  proposedBudget: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((val) => {
      if (val === undefined || val === null || val === "") return "0";
      if (typeof val === "number") return isNaN(val) ? "0" : val.toString();
      const cleaned = val.replace(/[^\d.]/g, "");
      return cleaned || "0";
    })
    .refine((val) => parseFloat(val) >= 0, "Anggaran tidak boleh bernilai negatif"),
  durationMonths: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((val) => {
      if (val === undefined || val === null || val === "") return null;
      const num = typeof val === "number" ? val : parseInt(String(val), 10);
      return isNaN(num) || num <= 0 ? null : Math.min(60, Math.round(num));
    }),
  targetBeneficiariesCount: beneficiaryCountSchema,
  targetBeneficiaries: z.string().max(1000).optional().nullable(),
  documentUrl: z.string().optional().nullable().or(z.literal("")),
});

export type CreateProposalInput = z.infer<typeof createProposalSchema>;
export type UpdateProposalInput = z.infer<typeof updateProposalSchema>;
export type ReviewProposalInput = z.infer<typeof reviewProposalSchema>;
export type OptimizeProposalInput = z.infer<typeof optimizeProposalSchema>;
