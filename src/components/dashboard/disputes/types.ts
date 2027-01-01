import type {
  DisputeActionTaken,
  DisputeCategory,
  DisputeSeverity,
  DisputeStatus,
} from "@/db/schema/program-disputes";

export type { DisputeActionTaken, DisputeCategory, DisputeSeverity, DisputeStatus };

export interface ProgramDisputeItem {
  id: string;
  programId: string;
  programTitle: string;
  programStatus: string;
  reporterUserId: string;
  reporterName: string | null;
  reporterSide: "COMPANY" | "PARTNER";
  companyName: string | null;
  partnerName: string | null;
  reportedSide: "COMPANY" | "PARTNER";
  reportedCompanyId: string | null;
  reportedPartnerId: string | null;
  category: DisputeCategory;
  severity: DisputeSeverity;
  title: string;
  description: string;
  evidenceUrl: string | null;
  status: DisputeStatus;
  adminResolutionNotes: string | null;
  actionTaken: DisputeActionTaken;
  resolvedBy: string | null;
  resolvedAt: string | Date | null;
  createdAt: string | Date;
}

export const DISPUTE_CATEGORY_LABELS: Record<DisputeCategory, string> = {
  PENYALAHGUNAAN_DANA: "Penyalahgunaan / Dana Termin Dibawa Kabur",
  LAPORAN_FIKTIF: "Nota / Laporan Keuangan Fiktif",
  MANGKIR_PELAKSANAAN: "Mangkir dari Pelaksanaan Program",
  TERMIN_TIDAK_CAIR: "Perusahaan Tidak Mencairkan Dana Termin",
  PELANGGARAN_MOU: "Pelanggaran Kesepakatan MoU",
  LAINNYA: "Pelanggaran Lainnya",
};

export const DISPUTE_STATUS_CONFIG: Record<
  DisputeStatus,
  { label: string; variant: "amber" | "blue" | "emerald" | "slate" }
> = {
  OPEN: { label: "Menunggu Tindak Lanjut Admin", variant: "amber" },
  UNDER_INVESTIGATION: { label: "Sedang Ditinjau Super Admin", variant: "blue" },
  RESOLVED: { label: "Selesai Ditindaklanjuti", variant: "emerald" },
  DISMISSED: { label: "Ditutup / Tidak Terbukti", variant: "slate" },
};

export const DISPUTE_SEVERITY_CONFIG: Record<
  DisputeSeverity,
  { label: string; badgeClass: string }
> = {
  MEDIUM: {
    label: "Sedang",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  HIGH: {
    label: "Tinggi",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  CRITICAL: {
    label: "Kritis / Mendesak",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const DISPUTE_ACTION_LABELS: Record<DisputeActionTaken, string> = {
  NONE: "Belum ada sanksi sistem",
  SUSPENDED_TARGET: "Pihak terlapor di-suspend",
  CANCELLED_PROGRAM: "Program dibatalkan",
  SUSPENDED_AND_CANCELLED: "Pihak terlapor di-suspend & program dibatalkan",
};

