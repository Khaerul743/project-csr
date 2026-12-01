import { CsrFocusArea } from "@/db/schema/csr-focus-areas";
import { OpportunityStatus } from "@/db/schema/opportunities";
import { ProposalStatus } from "@/db/schema/proposals";
import { OpportunityInvitationStatus } from "@/db/schema/opportunity-invitations";

export const FOCUS_AREA_CONFIG: Record<
  CsrFocusArea,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  LINGKUNGAN: { label: "Lingkungan & Alam", variant: "emerald" },
  PENDIDIKAN: { label: "Pendidikan & Literasi", variant: "blue" },
  KESEHATAN: { label: "Kesehatan Masyarakat", variant: "rose" },
  PEMBERDAYAAN_EKONOMI: { label: "Pemberdayaan Ekonomi / UMKM", variant: "amber" },
  INFRASTRUKTUR_SOSIAL: { label: "Infrastruktur Sosial", variant: "purple" },
  TANGGAP_BENCANA: { label: "Tanggap Kemanusiaan & Bencana", variant: "rose" },
  LAINNYA: { label: "Inisiatif Lainnya", variant: "slate" },
};

export const STATUS_CONFIG: Record<
  OpportunityStatus,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  OPEN: { label: "Buka Proposal", variant: "emerald" },
  DRAFT: { label: "Draf Internal", variant: "slate" },
  IN_REVIEW: { label: "Sedang Ditinjau", variant: "amber" },
  CLOSED: { label: "Selesai / Tutup", variant: "rose" },
};

export const PROPOSAL_STATUS_CONFIG: Record<
  ProposalStatus,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  SUBMITTED: { label: "Terkirim", variant: "blue" },
  UNDER_REVIEW: { label: "Dalam Tinjauan", variant: "amber" },
  REVISION_REQUESTED: { label: "Perlu Revisi", variant: "amber" },
  ACCEPTED: { label: "Disetujui", variant: "emerald" },
  REJECTED: { label: "Ditolak", variant: "rose" },
  WITHDRAWN: { label: "Ditarik", variant: "slate" },
};

export const INVITATION_STATUS_CONFIG: Record<
  OpportunityInvitationStatus,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  INVITED: { label: "Menunggu Respon", variant: "amber" },
  ACCEPTED: { label: "Diterima", variant: "emerald" },
  DECLINED: { label: "Ditolak", variant: "slate" },
  OVERDUE: { label: "Overdue", variant: "rose" },
};

export const COLLABORATION_STATUS_CONFIG: Record<
  string,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  NEGOTIATION: { label: "Tahap Negosiasi", variant: "amber" },
  AGREED: { label: "MoU Disepakati", variant: "emerald" },
  CANCELLED: { label: "Dibatalkan", variant: "rose" },
};

export const PROGRAM_STATUS_CONFIG: Record<
  string,
  { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "purple" | "slate" }
> = {
  PLANNED: { label: "Persiapan", variant: "blue" },
  IN_PROGRESS: { label: "Sedang Berjalan", variant: "amber" },
  COMPLETED: { label: "Selesai", variant: "emerald" },
  ON_HOLD: { label: "Ditunda", variant: "slate" },
  CANCELLED: { label: "Dibatalkan", variant: "rose" },
};

export function formatRupiah(val: number | string | null | undefined): string {
  if (val === undefined || val === null || val === "") return "Rp 0";
  const num = typeof val === "string" ? parseFloat(val) : val;
  if (isNaN(num)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatCompactRupiah(value: number | string | null | undefined): string {
  if (value === undefined || value === null || value === "") return "Rp 0";
  const num = typeof value === "string" ? parseFloat(value) : Number(value);
  if (isNaN(num) || num === 0) return "Rp 0";
  if (num >= 1_000_000_000) {
    const formatted = (num / 1_000_000_000).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    });
    return `Rp ${formatted} M`;
  }
  if (num >= 1_000_000) {
    const formatted = (num / 1_000_000).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    });
    return `Rp ${formatted} Jt`;
  }
  if (num >= 1_000) {
    const formatted = (num / 1_000).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    return `Rp ${formatted} Rb`;
  }
  return formatRupiah(num);
}

export function formatDate(val: string | null | undefined): string {
  if (!val) return "-";
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return "-";
  }
}

export function formatCurrencyInput(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === "") return "";
  const clean = String(val).replace(/[^\d]/g, "");
  if (!clean) return "";
  const num = parseInt(clean, 10);
  if (isNaN(num)) return "";
  return new Intl.NumberFormat("id-ID").format(num);
}

export function parseCurrencyInput(val: string | number | null | undefined): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const clean = String(val).replace(/[^\d]/g, "");
  if (!clean) return 0;
  const num = parseInt(clean, 10);
  return isNaN(num) ? 0 : num;
}

export function cleanProposalText(text?: string | null): string {
  if (!text) return "";
  return text
    .replace(/(?:\.\s*|\s+)?Proposal_CSR_[A-Za-z0-9_.]+(?:\.\.\.)?/gi, "")
    .trim();
}

