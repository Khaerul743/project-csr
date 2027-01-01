import { z } from "zod";
import {
  disputeActionTakenEnum,
  disputeCategoryEnum,
  disputeSeverityEnum,
  disputeStatusEnum,
} from "@/db/schema/program-disputes";

export const createDisputeSchema = z.object({
  category: z.enum(disputeCategoryEnum),
  severity: z.enum(disputeSeverityEnum).default("HIGH"),
  title: z.string().trim().min(5, "Judul laporan minimal 5 karakter").max(255),
  description: z.string().trim().min(15, "Kronologi laporan minimal 15 karakter").max(5000),
  evidenceUrl: z.string().max(1000).optional().nullable().or(z.literal("")),
});

export const resolveDisputeSchema = z.object({
  status: z.enum(disputeStatusEnum),
  adminResolutionNotes: z
    .string()
    .trim()
    .min(5, "Catatan tindak lanjut minimal 5 karakter")
    .max(3000),
  suspendTarget: z.boolean().optional().default(false),
  cancelProgram: z.boolean().optional().default(false),
});

export type CreateDisputeInput = z.infer<typeof createDisputeSchema>;
export type ResolveDisputeInput = z.infer<typeof resolveDisputeSchema>;
export type DisputeActionTaken = (typeof disputeActionTakenEnum)[number];

