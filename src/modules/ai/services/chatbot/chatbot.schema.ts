import { z } from "zod";
import { csrFocusAreaEnum } from "@/db/schema/csr-focus-areas";
import { proposalStatusEnum } from "@/db/schema/proposals";
import { programStatusEnum } from "@/db/schema/programs";

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1, "Pesan tidak boleh kosong"),
  attachedDocument: z
    .object({
      fileName: z.string(),
      fileSize: z.number(),
      mimeType: z.string().optional(),
    })
    .optional(),
});

export type ChatMessageDTO = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1, "Minimal ada 1 pesan"),
  context: z
    .object({
      currentPage: z.string().optional(),
      selectedOpportunityId: z.string().optional(),
      selectedProgramId: z.string().optional(),
      attachedSurveyDocument: z
        .object({
          fileName: z.string(),
          fileSize: z.number(),
          mimeType: z.string(),
          extractedSnippet: z.string().optional(),
          detectedProvince: z.string().optional(),
          detectedFocusAreas: z.array(z.string()).optional(),
        })
        .optional(),
    })
    .optional(),
});

export type ChatRequestDTO = z.infer<typeof chatRequestSchema>;

// Tool input schemas
export const searchOpportunitiesInputSchema = z.object({
  focusArea: z
    .enum(csrFocusAreaEnum)
    .optional()
    .describe("Fokus area CSR (contoh: LINGKUNGAN, PENDIDIKAN, KESEHATAN, PEMBERDAYAAN_EKONOMI, dll)"),
  location: z
    .string()
    .optional()
    .describe("Nama kota atau provinsi target (contoh: Jawa Barat, Surabaya, Bandung)"),
  minBudget: z
    .number()
    .optional()
    .describe("Batas minimal estimasi anggaran dalam Rupiah"),
  maxBudget: z
    .number()
    .optional()
    .describe("Batas maksimal estimasi anggaran dalam Rupiah"),
  keyword: z
    .string()
    .optional()
    .describe("Kata kunci pencarian pada judul atau deskripsi peluang CSR"),
});

export const getOpportunityDetailInputSchema = z.object({
  opportunityId: z.string().describe("ID dari peluang CSR yang ingin dilihat detail lengkapnya"),
});

export const getMyProposalsInputSchema = z.object({
  status: z
    .enum(proposalStatusEnum)
    .optional()
    .describe("Filter status proposal (SUBMITTED, UNDER_REVIEW, REVISION_REQUESTED, ACCEPTED, REJECTED)"),
});

export const getProposalDetailInputSchema = z.object({
  proposalId: z.string().describe("ID proposal yang ingin diinspeksi detail, feedback revisi, atau skor AI-nya"),
});

export const getMyProgramsOverviewInputSchema = z.object({
  status: z
    .enum(programStatusEnum)
    .optional()
    .describe("Filter status program (PLANNED, IN_PROGRESS, COMPLETED)"),
});

export const getProgramMilestonesProgressInputSchema = z.object({
  programId: z.string().describe("ID program CSR yang ingin dilihat progres tahapan aktivitas dan keuangannya"),
});

export const getCsrSdgsBenchmarkInputSchema = z.object({
  topic: z
    .string()
    .optional()
    .describe("Topik CSR atau target SDG yang ingin dicari panduannya (contoh: 'SDG 13', 'Pendidikan', 'Stunting')"),
});

export const getCompanyGeographicFootprintInputSchema = z.object({
  focusArea: z
    .enum(csrFocusAreaEnum)
    .optional()
    .describe("Filter bidang fokus CSR jika perusahaan ingin ekspansi program pada bidang tertentu"),
  islandGroup: z
    .string()
    .optional()
    .describe("Filter gugus kepulauan sasaran ekspansi (misal: 'Sumatra', 'Jawa', 'Kalimantan', 'Sulawesi', 'Bali & Nusa Tenggara', 'Maluku', 'Papua')"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .default(5)
    .describe("Jumlah rekomendasi wilayah yang belum terjangkau (default: 5)"),
});

export type GetCompanyGeographicFootprintInput = z.infer<typeof getCompanyGeographicFootprintInputSchema>;

export const recommendPartnersForOpportunityInputSchema = z.object({
  opportunityId: z
    .string()
    .optional()
    .describe("ID peluang CSR milik perusahaan jika sudah diketahui secara spesifik"),
  opportunityQuery: z
    .string()
    .optional()
    .describe("Kata kunci judul/topik peluang CSR milik perusahaan yang ingin dicarikan mitranya"),
  goalDescription: z
    .string()
    .optional()
    .describe("Deskripsi tujuan, kebutuhan, atau kriteria program CSR dari pengguna untuk dicocokkan dengan profil dan rekam jejak mitra"),
  focusArea: z
    .enum(csrFocusAreaEnum)
    .optional()
    .describe("Filter fokus area CSR (contoh: LINGKUNGAN, PENDIDIKAN, KESEHATAN, PEMBERDAYAAN_EKONOMI, INFRASTRUKTUR, BENCANA, LAINNYA)"),
  targetLocation: z
    .string()
    .optional()
    .describe("Kota atau provinsi sasaran program CSR (contoh: Makassar, Jawa Barat, Surabaya)"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .default(5)
    .describe("Jumlah maksimal rekomendasi mitra yang ditampilkan (default: 5)"),
});

export type RecommendPartnersForOpportunityInput = z.infer<typeof recommendPartnersForOpportunityInputSchema>;

export const searchExternalContextInputSchema = z.object({
  query: z
    .string()
    .min(3, "Query pencarian minimal 3 karakter")
    .describe("Kata kunci pencarian Google Indonesia yang spesifik dan faktual (misal: 'data prevalensi stunting NTT terbaru Kemenkes BPS', 'isu abrasi mangrove pesisir Makassar 2025')"),
  officialSourcesOnly: z
    .boolean()
    .optional()
    .default(false)
    .describe("Set true jika ingin memfokuskan pencarian ke situs resmi pemerintah/lembaga (.go.id / .or.id)"),
  numResults: z
    .number()
    .int()
    .min(1)
    .max(8)
    .optional()
    .default(5)
    .describe("Jumlah hasil pencarian eksternal yang diambil (default: 5)"),
});

export type SearchExternalContextInput = z.infer<typeof searchExternalContextInputSchema>;
