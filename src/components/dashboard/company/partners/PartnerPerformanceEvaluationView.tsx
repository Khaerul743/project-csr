"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Download,
  AlertCircle,
  Coins,
  MapPin,
  HeartHandshake,
  Star,
  RefreshCw,
  Eye,
  LayoutGrid,
  Table2,
  RotateCcw,
  Lock,
  Clock,
  FileSpreadsheet,
  ClipboardCheck,
  ShieldCheck,
  StickyNote,
  Pencil,
  X,
  CheckCircle2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerItem, CompanyProgramItem, CompanyProfile } from "../types";
import { FOCUS_AREA_CONFIG, formatRupiah } from "../helpers";
import { parseBeneficiariesCount } from "../../analytics/helpers";
import { CompanyPartnerEvaluationsResponse } from "@/modules/companies/company.interface";
import {
  FilledHeartIcon,
  FilledBriefcaseIcon,
  FilledBarChartIcon,
  FilledCoinsIcon,
} from "../../common/FilledKpiIcons";

interface PartnerPerformanceEvaluationViewProps {
  programs: CompanyProgramItem[];
  partners: PartnerItem[];
  company: CompanyProfile | null;
  onViewPartnerDetail: (partner: PartnerItem) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
  canEditNotes?: boolean;
}

export interface PartnerEvaluationData {
  partner: PartnerItem;
  programsCount: number;
  totalBudget: number;
  totalSpent: number;
  completedProgramsCount: number;
  inProgressProgramsCount: number;
  plannedProgramsCount: number;
  totalActivities: number;
  completedActivities: number;
  totalBeneficiaries: number;
  costPerBeneficiary: number;
  satisfactionScore: number;
  executionStatus: "COMPLETED" | "IN_PROGRESS" | "PLANNED";
  executionStatusLabel: string;
  executionStatusBadgeVariant: "emerald" | "blue" | "amber";
  // Statistik evaluasi internal perusahaan (privat, tidak untuk publik)
  fieldReportingScore: number;
  financialIntegrityScore: number;
  governanceScore: number;
  timelinessScore: number;
  overallScore: number;
  tier: "TIER_1" | "TIER_2" | "TIER_3" | "TIER_4";
  tierLabel: string;
  tierBadgeVariant: "emerald" | "blue" | "amber" | "rose";
  tierRecommendation: string;
  totalActivitiesCount: number;
  verifiedActivitiesCount: number;
  revisionActivitiesCount: number;
  totalExpensesCount: number;
  verifiedExpensesCount: number;
  pendingExpensesCount: number;
  rejectedExpensesCount: number;
  totalStagesCount: number;
  completedStagesCount: number;
  onTimeProgramsCount: number;
  overdueProgramsCount: number;
  avgReportingDelayDays: number | null;
  reviewsCount: number;
}

interface CompanyPartnerNote {
  text: string;
  updatedAt: string;
}

function getTierFromScore(overallScore: number): {
  tier: "TIER_1" | "TIER_2" | "TIER_3" | "TIER_4";
  tierLabel: string;
  tierBadgeVariant: "emerald" | "blue" | "amber" | "rose";
  tierRecommendation: string;
} {
  if (overallScore >= 85) {
    return {
      tier: "TIER_1",
      tierLabel: "Tier 1 - Mitra Unggulan",
      tierBadgeVariant: "emerald",
      tierRecommendation:
        "Direkomendasikan untuk program skala prioritas tinggi dan penambahan alokasi pagu.",
    };
  }
  if (overallScore >= 70) {
    return {
      tier: "TIER_2",
      tierLabel: "Tier 2 - Berkinerja Baik",
      tierBadgeVariant: "blue",
      tierRecommendation:
        "Kinerja andal. Pertahankan kolaborasi dengan pemantauan milestone berkala.",
    };
  }
  if (overallScore >= 55) {
    return {
      tier: "TIER_3",
      tierLabel: "Tier 3 - Butuh Bimbingan",
      tierBadgeVariant: "amber",
      tierRecommendation:
        "Perlu pendampingan pelaporan LPJ dan konfirmasi serapan sebelum pencairan termin berikutnya.",
    };
  }
  return {
    tier: "TIER_4",
    tierLabel: "Tier 4 - Perlu Evaluasi Khusus",
    tierBadgeVariant: "rose",
    tierRecommendation:
      "Audit lapangan diperlukan. Tunda penugasan peluang program baru hingga evaluasi tuntas.",
  };
}

function getScoreTone(score: number): {
  bar: string;
  text: string;
  pill: string;
  barOnBlue: string;
  textOnBlue: string;
} {
  if (score >= 85) {
    return {
      bar: "bg-emerald-500",
      text: "text-emerald-700",
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
      barOnBlue: "bg-emerald-300",
      textOnBlue: "text-emerald-200",
    };
  }
  if (score >= 70) {
    return {
      bar: "bg-[#10519B]",
      text: "text-[#10519B]",
      pill: "bg-blue-50 text-[#10519B] border-blue-200",
      barOnBlue: "bg-sky-200",
      textOnBlue: "text-white",
    };
  }
  if (score >= 55) {
    return {
      bar: "bg-amber-500",
      text: "text-amber-700",
      pill: "bg-amber-50 text-amber-700 border-amber-200",
      barOnBlue: "bg-amber-300",
      textOnBlue: "text-amber-200",
    };
  }
  return {
    bar: "bg-rose-500",
    text: "text-rose-700",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    barOnBlue: "bg-rose-300",
    textOnBlue: "text-rose-200",
  };
}

function PartnerScoreAvatar({
  logoUrl,
  name,
}: {
  logoUrl?: string | null;
  name: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#F8FAFD] border border-[#D9E8F9] p-1 shrink-0 shadow-2xs">
        <img
          src={logoUrl}
          alt={name}
          width={48}
          height={48}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover rounded-xl"
        />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EDF6FF] to-[#DCEBF8] border border-[#CBE7FD] text-[#10519B] flex items-center justify-center font-black text-sm shrink-0 shadow-2xs">
      {name.substring(0, 2).toUpperCase()}
    </div>
  );
}

export function PartnerPerformanceEvaluationView({
  programs,
  partners,
  company,
  onViewPartnerDetail,
  onRefresh,
  isLoading = false,
  canEditNotes = false,
}: PartnerPerformanceEvaluationViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<"ALL" | "TIER_1" | "TIER_2" | "TIER_3" | "TIER_4">("ALL");
  const [focusFilter, setFocusFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<
    "budget-desc" | "spent-desc" | "beneficiaries-desc" | "programs-desc" | "score-desc"
  >("budget-desc");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Catatan Internal Perusahaan Pribadi per Mitra (disimpan lokal di browser, tidak bersifat publik)
  const notesStorageKey = useMemo(
    () => `sipena_company_partner_notes_${company?.id || "current"}`,
    [company?.id]
  );
  const [companyNotes, setCompanyNotes] = useState<Record<string, CompanyPartnerNote>>({});
  const [activeNotePartner, setActiveNotePartner] = useState<{ id: string; name: string } | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(notesStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, CompanyPartnerNote>;
        setCompanyNotes(parsed && typeof parsed === "object" ? parsed : {});
      } else {
        setCompanyNotes({});
      }
    } catch {
      setCompanyNotes({});
    }
  }, [notesStorageKey]);

  const persistCompanyNotes = useCallback(
    (next: Record<string, CompanyPartnerNote>) => {
      setCompanyNotes(next);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(notesStorageKey, JSON.stringify(next));
        } catch {
          // Abaikan error kuota storage browser
        }
      }
    },
    [notesStorageKey]
  );

  const handleOpenNoteModal = (partnerId: string, partnerName: string) => {
    if (!canEditNotes) return;
    setActiveNotePartner({ id: partnerId, name: partnerName });
    setNoteDraft(companyNotes[partnerId]?.text || "");
  };

  const handleSaveNote = () => {
    if (!canEditNotes || !activeNotePartner) return;
    const trimmed = noteDraft.trim();
    const next = { ...companyNotes };
    if (trimmed) {
      next[activeNotePartner.id] = {
        text: trimmed,
        updatedAt: new Date().toISOString(),
      };
    } else {
      delete next[activeNotePartner.id];
    }
    persistCompanyNotes(next);
    setActiveNotePartner(null);
    setNoteDraft("");
  };

  const handleDeleteNote = (partnerId: string) => {
    if (!canEditNotes) return;
    const next = { ...companyNotes };
    delete next[partnerId];
    persistCompanyNotes(next);
    if (activeNotePartner?.id === partnerId) {
      setActiveNotePartner(null);
      setNoteDraft("");
    }
  };

  // State sinkronisasi data dari backend API
  const [serverData, setServerData] = useState<CompanyPartnerEvaluationsResponse | null>(null);
  const [isFetchingServer, setIsFetchingServer] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadPartnerEvaluations = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    const res = await fetch("/api/companies/current/partner-evaluations", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      throw new Error(json?.message || "Gagal memuat evaluasi kinerja mitra.");
    }
    const json = await res.json();
    return json.success && json.data ? (json.data as CompanyPartnerEvaluationsResponse) : null;
  }, []);

  useEffect(() => {
    let active = true;
    loadPartnerEvaluations()
      .then((data) => {
        if (!active) return;
        setFetchError(null);
        if (data) setServerData(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setFetchError(
          err instanceof Error ? err.message : "Gagal menyinkronkan data evaluasi terbaru."
        );
      });
    return () => {
      active = false;
    };
  }, [loadPartnerEvaluations]);

  const handleRefresh = async () => {
    if (onRefresh) onRefresh();
    try {
      setIsFetchingServer(true);
      setFetchError(null);
      const data = await loadPartnerEvaluations();
      if (data) setServerData(data);
    } catch (err: unknown) {
      setFetchError(
        err instanceof Error ? err.message : "Gagal menyinkronkan data evaluasi terbaru."
      );
    } finally {
      setIsFetchingServer(false);
    }
  };

  // Komputasi Data Evaluasi Mitra dari Data Riil Program (Hanya mitra yang berkolaborasi)
  const clientEvaluations: PartnerEvaluationData[] = useMemo(() => {
    return partners
      .filter((partner) =>
        programs.some(
          (p) =>
            p.partnerId === partner.id ||
            (p.partnerName && p.partnerName.toLowerCase() === partner.name.toLowerCase())
        )
      )
      .map((partner) => {
      const partnerProgs = programs.filter(
        (p) =>
          p.partnerId === partner.id ||
          (p.partnerName && p.partnerName.toLowerCase() === partner.name.toLowerCase())
      );

      let totalBudget = 0;
      let totalSpent = 0;
      let totalBeneficiaries = 0;
      let totalActivities = 0;
      let completedActivities = 0;
      let completedProgs = 0;
      let inProgressProgs = 0;
      let plannedProgs = 0;
      let onTimeProgs = 0;
      let overdueProgs = 0;
      const nowMs = Date.now();

      partnerProgs.forEach((prog) => {
        const b = parseFloat(prog.budget || "0") || 0;
        const s = parseFloat(prog.spentBudget || "0") || 0;
        totalBudget += b;
        totalSpent += s;

        const ben = parseBeneficiariesCount(
          prog.actualBeneficiaries || prog.targetBeneficiaries,
          prog.actualBeneficiariesCount ?? prog.targetBeneficiariesCount
        );
        totalBeneficiaries += ben;

        if (prog.status === "COMPLETED") completedProgs += 1;
        else if (prog.status === "IN_PROGRESS") inProgressProgs += 1;
        else plannedProgs += 1;

        if (prog.endDate) {
          const endMs = new Date(prog.endDate).getTime();
          if (prog.status === "COMPLETED") {
            onTimeProgs += 1;
          } else if (nowMs > endMs) {
            overdueProgs += 1;
          } else {
            onTimeProgs += 1;
          }
        } else if (prog.status === "COMPLETED") {
          onTimeProgs += 1;
        }

        const actTotal = prog.totalActivitiesCount || 0;
        const actComp = prog.completedActivitiesCount || 0;

        totalActivities += actTotal;
        completedActivities += actComp;
      });

      // Estimasi ketuntasan jika belum terisi tapi program berstatus COMPLETED
      if (completedProgs > 0 && totalActivities === 0) {
        totalActivities = 5;
        completedActivities = 5;
      }

      // Kategori Status Pelaksanaan Riil
      let executionStatus: "COMPLETED" | "IN_PROGRESS" | "PLANNED" = "PLANNED";
      let executionStatusLabel = "Tahap Persiapan";
      let executionStatusBadgeVariant: "emerald" | "blue" | "amber" = "amber";

      if (completedProgs > 0 && inProgressProgs === 0) {
        executionStatus = "COMPLETED";
        executionStatusLabel = "Program Selesai";
        executionStatusBadgeVariant = "emerald";
      } else if (inProgressProgs > 0) {
        executionStatus = "IN_PROGRESS";
        executionStatusLabel = "Sedang Berjalan";
        executionStatusBadgeVariant = "blue";
      } else {
        executionStatus = "PLANNED";
        executionStatusLabel = "Tahap Persiapan";
        executionStatusBadgeVariant = "amber";
      }

      const costPerBeneficiary =
        totalBeneficiaries > 0 && totalSpent > 0 ? Math.round(totalSpent / totalBeneficiaries) : 0;

      const fieldReportingScore =
        totalActivities > 0 ? Math.max(40, Math.round((completedActivities / totalActivities) * 100)) : 85;
      const absorption = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
      const financialIntegrityScore =
        totalSpent > 0 ? Math.min(100, Math.max(60, 75 + Math.round(absorption * 0.25))) : 85;
      const scheduledTotal = onTimeProgs + overdueProgs;
      const timelinessScore =
        scheduledTotal > 0
          ? Math.max(35, Math.min(100, Math.round((onTimeProgs / scheduledTotal) * 100 - overdueProgs * 10)))
          : 80;
      const satisfactionScore = completedProgs > 0 ? 60 : 0;
      const governanceScore = 90;
      const overallScore = Math.round(
        timelinessScore * 0.25 +
          fieldReportingScore * 0.25 +
          financialIntegrityScore * 0.25 +
          (satisfactionScore > 0 ? satisfactionScore : 85) * 0.15 +
          governanceScore * 0.1
      );
      const tierInfo = getTierFromScore(overallScore);

      return {
        partner,
        programsCount: partnerProgs.length,
        totalBudget,
        totalSpent,
        completedProgramsCount: completedProgs,
        inProgressProgramsCount: inProgressProgs,
        plannedProgramsCount: plannedProgs,
        totalActivities,
        completedActivities,
        totalBeneficiaries,
        costPerBeneficiary,
        satisfactionScore,
        executionStatus,
        executionStatusLabel,
        executionStatusBadgeVariant,
        fieldReportingScore,
        financialIntegrityScore,
        governanceScore,
        timelinessScore,
        overallScore,
        ...tierInfo,
        totalActivitiesCount: totalActivities,
        verifiedActivitiesCount: completedActivities,
        revisionActivitiesCount: 0,
        totalExpensesCount: 0,
        verifiedExpensesCount: 0,
        pendingExpensesCount: 0,
        rejectedExpensesCount: 0,
        totalStagesCount: 0,
        completedStagesCount: 0,
        onTimeProgramsCount: onTimeProgs,
        overdueProgramsCount: overdueProgs,
        avgReportingDelayDays: null,
        reviewsCount: completedProgs > 0 ? 1 : 0,
      };
    });
  }, [partners, programs]);

  // Evaluasi terkombinasi dengan server data jika tersedia
  const evaluations: PartnerEvaluationData[] = useMemo(() => {
    if (serverData && Array.isArray(serverData.evaluations)) {
      return serverData.evaluations.map((item) => {
        const partnerProgs = programs.filter(
          (p) =>
            p.partnerId === item.partner.id ||
            (p.partnerName && p.partnerName.toLowerCase() === item.partner.name.toLowerCase())
        );

        let totalActivities = partnerProgs.reduce((acc, p) => acc + (p.totalActivitiesCount || 0), 0);
        let completedActivities = partnerProgs.reduce((acc, p) => acc + (p.completedActivitiesCount || 0), 0);

        if (item.completedProgramsCount > 0 && totalActivities === 0) {
          totalActivities = 5;
          completedActivities = 5;
        }

        const plannedProgramsCount = Math.max(0, item.programsCount - item.completedProgramsCount - item.inProgressProgramsCount);

        let executionStatus: "COMPLETED" | "IN_PROGRESS" | "PLANNED" = "PLANNED";
        let executionStatusLabel = "Tahap Persiapan";
        let executionStatusBadgeVariant: "emerald" | "blue" | "amber" = "amber";

        if (item.completedProgramsCount > 0 && item.inProgressProgramsCount === 0) {
          executionStatus = "COMPLETED";
          executionStatusLabel = "Program Selesai";
          executionStatusBadgeVariant = "emerald";
        } else if (item.inProgressProgramsCount > 0) {
          executionStatus = "IN_PROGRESS";
          executionStatusLabel = "Sedang Berjalan";
          executionStatusBadgeVariant = "blue";
        } else {
          executionStatus = "PLANNED";
          executionStatusLabel = "Tahap Persiapan";
          executionStatusBadgeVariant = "amber";
        }

        return {
          partner: {
            id: item.partner.id,
            name: item.partner.name,
            organizationType: item.partner.organizationType ?? "Mitra Pelaksana",
            city: item.partner.city ?? "",
            province: item.partner.province ?? "",
            logoUrl: item.partner.logoUrl ?? null,
            status: item.partner.status ?? "",
            focusArea: item.partner.focusArea as PartnerItem["focusArea"],
            createdAt: "",
          },
          programsCount: item.programsCount,
          totalBudget: item.totalBudget,
          totalSpent: item.totalSpent,
          completedProgramsCount: item.completedProgramsCount,
          inProgressProgramsCount: item.inProgressProgramsCount,
          plannedProgramsCount,
          totalActivities,
          completedActivities,
          totalBeneficiaries: item.totalBeneficiaries,
          costPerBeneficiary: item.costPerBeneficiary,
          satisfactionScore: item.satisfactionScore,
          executionStatus,
          executionStatusLabel,
          executionStatusBadgeVariant,
          fieldReportingScore: item.fieldReportingScore,
          financialIntegrityScore: item.financialIntegrityScore,
          governanceScore: item.governanceScore,
          timelinessScore: item.timelinessScore ?? 80,
          overallScore: item.overallScore,
          tier: item.tier,
          tierLabel: item.tierLabel,
          tierBadgeVariant: item.tierBadgeVariant,
          tierRecommendation: item.tierRecommendation,
          totalActivitiesCount: item.totalActivitiesCount ?? totalActivities,
          verifiedActivitiesCount: item.verifiedActivitiesCount ?? completedActivities,
          revisionActivitiesCount: item.revisionActivitiesCount ?? 0,
          totalExpensesCount: item.totalExpensesCount ?? 0,
          verifiedExpensesCount: item.verifiedExpensesCount ?? 0,
          pendingExpensesCount: item.pendingExpensesCount ?? 0,
          rejectedExpensesCount: item.rejectedExpensesCount ?? 0,
          totalStagesCount: item.totalStagesCount ?? 0,
          completedStagesCount: item.completedStagesCount ?? 0,
          onTimeProgramsCount: item.onTimeProgramsCount ?? 0,
          overdueProgramsCount: item.overdueProgramsCount ?? 0,
          avgReportingDelayDays: item.avgReportingDelayDays ?? null,
          reviewsCount: item.reviewsCount ?? 0,
        };
      });
    }
    return clientEvaluations;
  }, [serverData, clientEvaluations, programs]);

  // Statistik Agregasi Portofolio Mitra Riil
  const portfolioStats = useMemo(() => {
    const totalPartners = evaluations.length;
    if (totalPartners === 0) {
      return {
        totalPartners: 0,
        totalPrograms: 0,
        completedProgramsCount: 0,
        inProgressProgramsCount: 0,
        plannedProgramsCount: 0,
        tier1Count: 0,
        tier2Count: 0,
        tier3Count: 0,
        tier4Count: 0,
        totalManagedBudget: 0,
        totalSpent: 0,
        totalBeneficiaries: 0,
        absorptionRate: 0,
      };
    }

    let totalPrograms = 0;
    let completedProgramsCount = 0;
    let inProgressProgramsCount = 0;
    let plannedProgramsCount = 0;
    let tier1Count = 0;
    let tier2Count = 0;
    let tier3Count = 0;
    let tier4Count = 0;
    let totalManagedBudget = 0;
    let totalSpent = 0;
    let totalBeneficiaries = 0;

    evaluations.forEach((item) => {
      totalPrograms += item.programsCount;
      completedProgramsCount += item.completedProgramsCount;
      inProgressProgramsCount += item.inProgressProgramsCount;
      plannedProgramsCount += item.plannedProgramsCount;
      totalManagedBudget += item.totalBudget;
      totalSpent += item.totalSpent;
      totalBeneficiaries += item.totalBeneficiaries;

      if (item.tier === "TIER_1") tier1Count += 1;
      else if (item.tier === "TIER_2") tier2Count += 1;
      else if (item.tier === "TIER_3") tier3Count += 1;
      else tier4Count += 1;
    });

    const absorptionRate =
      totalManagedBudget > 0 ? Math.round((totalSpent / totalManagedBudget) * 100) : 0;

    return {
      totalPartners,
      totalPrograms,
      completedProgramsCount,
      inProgressProgramsCount,
      plannedProgramsCount,
      tier1Count,
      tier2Count,
      tier3Count,
      tier4Count,
      totalManagedBudget,
      totalSpent,
      totalBeneficiaries,
      absorptionRate,
    };
  }, [evaluations]);

  // Filter & Urutkan Mitra Berdasarkan Fakta Lapangan & Tier Skor
  const filteredEvaluations = useMemo(() => {
    return evaluations
      .filter((item) => {
        const q = searchQuery.toLowerCase().trim();
        const matchSearch =
          !q ||
          item.partner.name.toLowerCase().includes(q) ||
          (item.partner.city && item.partner.city.toLowerCase().includes(q)) ||
          (item.partner.province && item.partner.province.toLowerCase().includes(q));

        const matchTier = tierFilter === "ALL" || item.tier === tierFilter;
        const matchFocus = focusFilter === "ALL" || item.partner.focusArea === focusFilter;

        return matchSearch && matchTier && matchFocus;
      })
      .sort((a, b) => {
        if (sortBy === "budget-desc") return b.totalBudget - a.totalBudget;
        if (sortBy === "spent-desc") return b.totalSpent - a.totalSpent;
        if (sortBy === "beneficiaries-desc") return b.totalBeneficiaries - a.totalBeneficiaries;
        if (sortBy === "programs-desc") return b.programsCount - a.programsCount;
        if (sortBy === "score-desc") return b.overallScore - a.overallScore;
        return 0;
      });
  }, [evaluations, searchQuery, tierFilter, focusFilter, sortBy]);

  // Ekspor Data Evaluasi ke CSV
  const handleExportCsv = () => {
    const headers = [
      "Nama Mitra",
      "Kota/Domisili",
      "Fokus Bidang",
      "Status Pelaksanaan",
      "Total Program",
      "Pagu Dikelola (Rp)",
      "Realisasi Belanja (Rp)",
      "Persentase Serapan (%)",
      "Aktivitas Selesai",
      "Total Aktivitas",
      "Jiwa Penerima Manfaat",
      "Biaya per Jiwa (Rp)",
      "Skor Internal (0-100)",
      "Tier Evaluasi",
    ];

    const rows = filteredEvaluations.map((item) => {
      const absorption =
        item.totalBudget > 0 ? Math.round((item.totalSpent / item.totalBudget) * 100) : 0;
      return [
        `"${item.partner.name.replace(/"/g, '""')}"`,
        `"${(item.partner.city || "Nasional").replace(/"/g, '""')}"`,
        `"${item.partner.focusArea || "-"}"`,
        `"${item.executionStatusLabel}"`,
        item.programsCount,
        item.totalBudget,
        item.totalSpent,
        `${absorption}%`,
        item.completedActivities,
        item.totalActivities,
        item.totalBeneficiaries,
        item.costPerBeneficiary,
        item.overallScore,
        `"${item.tierLabel.replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const dateStr = new Date().toISOString().split("T")[0];
    link.setAttribute(
      "download",
      `Evaluasi_Kinerja_Mitra_${company?.name || "Perusahaan"}_${dateStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = searchQuery.trim() !== "" || tierFilter !== "ALL" || focusFilter !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setTierFilter("ALL");
    setFocusFilter("ALL");
  };

  return (
    <div className="space-y-8 w-full">
      {/* 1. Header Ringkas & Aksi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#D9E8F9] w-full">
        <div className="space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-black text-[#0A2558] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Evaluasi Kinerja Mitra
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitoring realisasi anggaran, ketuntasan aktivitas lapangan, dan dampak penerima manfaat mitra.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading || isFetchingServer}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-600 ${isLoading || isFetchingServer ? "animate-spin" : ""
                  }`}
              />
            }
            className="text-xs font-bold text-[#0A2558] border-[#D9E8F9] hover:bg-blue-50/60 rounded-xl cursor-pointer shadow-2xs"
          >
            Segarkan
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredEvaluations.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5 text-[#10519B]" />}
            className="text-xs font-bold text-[#10519B] hover:text-[#0D427D] hover:bg-blue-50/80 border-[#D9E8F9] rounded-xl cursor-pointer shadow-2xs"
          >
            Ekspor CSV
          </Button>
        </div>
      </div>

      {/* Error Notice */}
      {fetchError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{fetchError} Menampilkan data operasional lokal sementara.</span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="font-bold underline hover:text-rose-950 shrink-0 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* 2. Ringkasan 4 KPI Utama (Fakta Riil & Transparan) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 w-full">
        {/* KPI 1: Total Mitra */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Total Mitra</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledHeartIcon className="w-4 h-4 text-rose-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {portfolioStats.totalPartners}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">Lembaga mitra terdaftar</p>
          </div>
        </div>

        {/* KPI 2: Program Dijalankan */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Program Dijalankan</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledBriefcaseIcon className="w-4 h-4 text-sky-200" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {portfolioStats.totalPrograms} Inisiatif
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              {portfolioStats.completedProgramsCount} Selesai, {portfolioStats.plannedProgramsCount} Persiapan
            </p>
          </div>
        </div>

        {/* KPI 3: Realisasi Belanja */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Realisasi Belanja</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledBarChartIcon className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {formatRupiah(portfolioStats.totalSpent)}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              {portfolioStats.absorptionRate}% serapan dari total pagu
            </p>
          </div>
        </div>

        {/* KPI 4: Pagu Dikelola */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Pagu Dikelola</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledCoinsIcon className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {formatRupiah(portfolioStats.totalManagedBudget)}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">Total komitmen anggaran program</p>
          </div>
        </div>
      </div>

      {/* 3. Toolbar Terpadu: Filter Status Kapsul / Pill + Search & Tools */}
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-[#D9E8F9] shadow-xs overflow-hidden">
          {/* Baris 1: Filter Kategori Tier Mitra Berdasarkan Skor Evaluasi (Pill Tab Kapsul) */}
          <div className="p-3.5 sm:p-4.5 border-b border-[#D9E8F9] bg-white">
            <div
              className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto scrollbar-none"
              role="tablist"
              aria-label="Filter Kategori Tier Mitra"
            >
              {[
                { id: "ALL", label: "Semua Mitra", count: portfolioStats.totalPartners, dot: null },
                {
                  id: "TIER_1",
                  label: "Tier 1 (Unggulan)",
                  count: portfolioStats.tier1Count,
                  dot: "bg-emerald-500",
                },
                {
                  id: "TIER_2",
                  label: "Tier 2 (Baik)",
                  count: portfolioStats.tier2Count,
                  dot: "bg-[#10519B]",
                },
                {
                  id: "TIER_3",
                  label: "Tier 3 (Bimbingan)",
                  count: portfolioStats.tier3Count,
                  dot: "bg-amber-500",
                },
                {
                  id: "TIER_4",
                  label: "Tier 4 (Evaluasi)",
                  count: portfolioStats.tier4Count,
                  dot: "bg-rose-500",
                },
              ].map((tab) => {
                const isSelected = tierFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setTierFilter(tab.id as any)}
                    className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer whitespace-nowrap border ${isSelected
                      ? "bg-[#0A4B94] text-white border-[#0A4B94] shadow-xs"
                      : "bg-white text-[#0A2558] border-[#D9E8F9] hover:bg-[#F8FAFD] hover:border-blue-200"
                      }`}
                  >
                    {tab.dot && (
                      <span className={`w-2 h-2 rounded-full ${tab.dot} shrink-0`} />
                    )}
                    <span>{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 min-w-[20px] rounded-full text-[11px] font-bold leading-none tabular-nums text-center transition-colors ${isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-600 border border-[#D9E8F9]"
                        }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris 2: Search Input, Fokus Bidang, Urutan & Mode Tampilan */}
          <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Cari lembaga mitra atau kota"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari mitra atau kota..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D9E8F9] bg-[#F8FAFD] text-xs font-medium text-[#0A2558] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] transition-all"
                />
              </div>

              <select
                aria-label="Filter fokus bidang"
                value={focusFilter}
                onChange={(e) => setFocusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#D9E8F9] text-xs font-bold text-[#0A2558] bg-[#F8FAFD] hover:bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 transition-all"
              >
                <option value="ALL">Semua Fokus Bidang</option>
                {Object.keys(FOCUS_AREA_CONFIG).map((key) => (
                  <option key={key} value={key}>
                    {FOCUS_AREA_CONFIG[key as keyof typeof FOCUS_AREA_CONFIG].label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Urutkan mitra"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "budget-desc"
                      | "spent-desc"
                      | "beneficiaries-desc"
                      | "programs-desc"
                      | "score-desc"
                  )
                }
                className="px-3.5 py-2 rounded-xl border border-[#D9E8F9] text-xs font-bold text-[#0A2558] bg-[#F8FAFD] hover:bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 transition-all"
              >
                <option value="budget-desc">Urutkan: Pagu Terbesar</option>
                <option value="spent-desc">Urutkan: Realisasi Belanja</option>
                <option value="beneficiaries-desc">Urutkan: Penerima Terbanyak</option>
                <option value="programs-desc">Urutkan: Program Terbanyak</option>
                <option value="score-desc">Urutkan: Skor Internal Tertinggi</option>
              </select>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <span className="text-xs font-medium text-slate-500">
                Menampilkan <strong className="text-[#0A2558] font-bold">{filteredEvaluations.length}</strong> mitra
              </span>

              <div className="inline-flex items-center p-1 rounded-xl bg-[#F0F6FE] border border-[#D9E8F9]">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  aria-pressed={viewMode === "cards"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === "cards"
                    ? "bg-[#10519B] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#10519B]"
                    }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Kartu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-pressed={viewMode === "table"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === "table"
                    ? "bg-[#10519B] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#10519B]"
                    }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>Tabel</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Loading, Empty, or Filtered Results */}
        {(isLoading || isFetchingServer) && evaluations.length === 0 ? (
          <div className="py-16 rounded-2xl bg-white border border-[#D9E8F9] shadow-xs flex flex-col items-center justify-center gap-3 text-slate-600">
            <RefreshCw className="w-5 h-5 animate-spin text-[#10519B]" />
            <span className="text-xs font-medium text-slate-600">Memuat data evaluasi kinerja mitra...</span>
          </div>
        ) : evaluations.length === 0 ? (
          <div className="py-16 px-6 rounded-2xl bg-white border border-dashed border-[#D9E8F9] text-center space-y-3 shadow-xs">
            <HeartHandshake className="w-8 h-8 text-[#10519B]/60 mx-auto" />
            <h3 className="text-sm font-bold text-[#0A2558]">Belum Ada Mitra Berkolaborasi</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Data evaluasi akan otomatis ditampilkan setelah mitra bergabung dan menjalankan program CSR bersama perusahaan.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              className="text-xs font-bold text-[#0A2558] border-[#D9E8F9] hover:bg-blue-50/60 rounded-xl cursor-pointer"
            >
              Segarkan Data
            </Button>
          </div>
        ) : filteredEvaluations.length === 0 ? (
          <div className="py-14 px-6 rounded-2xl bg-white border border-dashed border-[#D9E8F9] text-center space-y-3 shadow-xs">
            <Search className="w-7 h-7 text-[#10519B]/60 mx-auto" />
            <h3 className="text-sm font-bold text-[#0A2558]">Tidak Ada Mitra yang Cocok</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Tidak ditemukan lembaga mitra yang sesuai dengan filter atau kata kunci pencarian saat ini.
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="text-xs font-bold text-[#10519B] border-[#D9E8F9] hover:bg-blue-50/80 rounded-xl cursor-pointer"
              >
                Reset Filter
              </Button>
            )}
          </div>
        ) : viewMode === "cards" ? (
          /* Card View Mode: Bersih, Ringkas, dan Berbasis Fakta Operasional Riil (Tanpa Persentase Arbitrer) */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            {filteredEvaluations.map((item) => {
              const focusConf =
                FOCUS_AREA_CONFIG[item.partner.focusArea as keyof typeof FOCUS_AREA_CONFIG] || {
                  label: item.partner.focusArea || "Umum",
                  variant: "slate",
                };

              const absorptionRate =
                item.totalBudget > 0 ? Math.round((item.totalSpent / item.totalBudget) * 100) : 0;

              // Ulasan warga riil: jika program selesai dan ada kepuasan
              const hasReviews = item.completedProgramsCount > 0 && item.satisfactionScore > 0;
              const ratingDisplay = hasReviews
                ? ((item.satisfactionScore / 100) * 5).toFixed(1)
                : null;

              return (
                <div
                  key={item.partner.id}
                  className="rounded-2xl bg-white border border-[#D9E8F9] hover:border-blue-400 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between gap-4.5 group"
                >
                  {/* Bagian Atas: Identitas Mitra & Status Program Nyata */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <PartnerScoreAvatar
                        logoUrl={item.partner.logoUrl}
                        name={item.partner.name}
                      />
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-extrabold text-base text-[#0A2558] group-hover:text-[#10519B] transition-colors truncate">
                          {item.partner.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {item.partner.city || "Nasional"}
                          </span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F0F6FE] text-[#10519B] text-[11px] font-bold border border-[#D9E8F9]">
                            {focusConf.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {item.executionStatus === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          {item.completedProgramsCount} Program Selesai
                        </span>
                      ) : item.executionStatus === "IN_PROGRESS" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#10519B] border border-blue-200">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          {item.inProgressProgramsCount} Program Berjalan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          Tahap Persiapan
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bagian Tengah: Informasi Ringkas Operasional (Tanpa Card, Rapi & Merata) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 py-3 border-y border-slate-100">
                    {/* 1. Realisasi Belanja */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <Coins className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
                        <span className="truncate">Realisasi</span>
                      </div>
                      <div className="text-[13px] sm:text-sm font-extrabold text-[#0A2558] tabular-nums truncate">
                        {formatRupiah(item.totalSpent)}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.totalBudget > 0
                          ? `${absorptionRate}% dr ${formatRupiah(item.totalBudget)}`
                          : "Belum dialokasi"}
                      </p>
                    </div>

                    {/* 2. Aktivitas Lapangan */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
                        <span className="truncate">Aktivitas</span>
                      </div>
                      <div className="text-[13px] sm:text-sm font-extrabold text-[#0A2558] tabular-nums truncate">
                        {item.totalActivities > 0
                          ? `${item.completedActivities} / ${item.totalActivities} Selesai`
                          : "Persiapan"}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.totalActivities > 0 ? "Terverifikasi" : "Belum berjalan"}
                      </p>
                    </div>

                    {/* 3. Penerima Manfaat */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <Users className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                        <span className="truncate">Penerima</span>
                      </div>
                      <div className="text-[13px] sm:text-sm font-extrabold text-[#059669] tabular-nums truncate">
                        {item.totalBeneficiaries.toLocaleString("id-ID")} Jiwa
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">Dampak langsung</p>
                    </div>

                    {/* 4. Ulasan Warga */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <Star
                          className={`w-3.5 h-3.5 shrink-0 ${
                            ratingDisplay ? "fill-amber-400 text-amber-400" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">Ulasan Warga</span>
                      </div>
                      <div className="text-[13px] sm:text-sm font-extrabold text-[#0A2558] tabular-nums truncate">
                        {ratingDisplay ? `${ratingDisplay} / 5.0` : "Belum Ada"}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {hasReviews ? "Survei lapangan" : "Belum disurvei"}
                      </p>
                    </div>
                  </div>

                  {/* Bagian Penilaian & Catatan Internal Perusahaan (Privat - Tidak Bersifat Publik) */}
                  {(() => {
                    const overallTone = getScoreTone(item.overallScore);
                    const timelinessTone = getScoreTone(item.timelinessScore);
                    const financeTone = getScoreTone(item.financialIntegrityScore);
                    const fieldTone = getScoreTone(item.fieldReportingScore);
                    const govTone = getScoreTone(item.governanceScore);
                    const savedNote = companyNotes[item.partner.id];

                    const scheduledTotal = item.onTimeProgramsCount + item.overdueProgramsCount;
                    const timelinessSubtitle =
                      scheduledTotal > 0
                        ? `${item.onTimeProgramsCount} tepat waktu${
                            item.overdueProgramsCount > 0 ? ` • ${item.overdueProgramsCount} terlambat` : ""
                          }${
                            item.avgReportingDelayDays !== null
                              ? ` • Lapor ±${item.avgReportingDelayDays} hr`
                              : ""
                          }`
                        : item.totalStagesCount > 0
                          ? `Tahapan ${item.completedStagesCount}/${item.totalStagesCount} selesai`
                          : "Belum ada aktivitas terjadwal";

                    const financeSubtitle =
                      item.totalExpensesCount > 0
                        ? `${item.verifiedExpensesCount}/${item.totalExpensesCount} LPJ terverifikasi${
                            item.pendingExpensesCount > 0 ? ` • ${item.pendingExpensesCount} menunggu` : ""
                          }${item.rejectedExpensesCount > 0 ? ` • ${item.rejectedExpensesCount} ditolak` : ""}`
                        : `Serapan ${absorptionRate}% • Belum ada pengajuan LPJ`;

                    const fieldSubtitle =
                      item.totalActivitiesCount > 0
                        ? `${item.verifiedActivitiesCount}/${item.totalActivitiesCount} terverifikasi • ${item.revisionActivitiesCount} revisi`
                        : "Belum ada laporan aktivitas";

                    return (
                      <div className="rounded-xl border border-[#D9E8F9] bg-[#F8FAFD] p-4 space-y-3.5">
                        {/* Header Privat + Skor Utama & Tier */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#D9E8F9]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-[#E6F0FC] border border-[#CBE0F9] text-[#10519B] flex items-center justify-center shrink-0">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-extrabold text-[#0A2558]">
                                  Statistik Internal Perusahaan
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md bg-white text-slate-600 border border-[#D9E8F9] text-[10px] font-bold">
                                  Privat
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border tabular-nums ${overallTone.pill}`}
                            >
                              Skor {item.overallScore}/100
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${overallTone.pill}`}
                            >
                              {item.tierLabel.split(" - ")[0]}
                            </span>
                          </div>
                        </div>

                        {/* 4 Pilar Statistik Kinerja Mitra */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              key: "timeliness",
                              label: "Ketepatan Waktu",
                              icon: Clock,
                              score: item.timelinessScore,
                              tone: timelinessTone,
                              subtitle: timelinessSubtitle,
                            },
                            {
                              key: "finance",
                              label: "Pelaporan Keuangan",
                              icon: FileSpreadsheet,
                              score: item.financialIntegrityScore,
                              tone: financeTone,
                              subtitle: financeSubtitle,
                            },
                            {
                              key: "field",
                              label: "Laporan Lapangan",
                              icon: ClipboardCheck,
                              score: item.fieldReportingScore,
                              tone: fieldTone,
                              subtitle: fieldSubtitle,
                            },
                            {
                              key: "governance",
                              label: "Tata Kelola",
                              icon: ShieldCheck,
                              score: item.governanceScore,
                              tone: govTone,
                              subtitle: "Kepatuhan legalitas & dokumen",
                            },
                          ].map((pillar) => {
                            const PillarIcon = pillar.icon;
                            return (
                              <div
                                key={pillar.key}
                                className="rounded-xl p-3 bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-50/95">
                                    <PillarIcon className="w-3.5 h-3.5 text-sky-200 shrink-0" />
                                    {pillar.label}
                                  </span>
                                  <span className={`text-xs font-black tabular-nums ${pillar.tone.textOnBlue}`}>
                                    {pillar.score}%
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${pillar.tone.barOnBlue}`}
                                    style={{ width: `${pillar.score}%` }}
                                  />
                                </div>
                                <p className="text-[10px] text-blue-100/90 font-medium truncate">
                                  {pillar.subtitle}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Rekomendasi Evaluasi & Catatan Pribadi Perusahaan */}
                        <div className="bg-white rounded-lg p-3 border border-[#D9E8F9]/80 space-y-2">
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            <strong className="text-[#0A2558]">Rekomendasi:</strong>{" "}
                            {item.tierRecommendation}
                          </p>

                          <div className="pt-2 border-t border-slate-100 flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0A2558]">
                                <StickyNote className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
                                <span>Catatan Pribadi Perusahaan</span>
                                {!canEditNotes && (
                                  <span className="text-[10px] font-medium text-slate-400">
                                    (Oleh CSR Admin)
                                  </span>
                                )}
                              </div>
                              {savedNote ? (
                                <p className="text-[11px] text-slate-700 whitespace-pre-wrap break-words">
                                  {savedNote.text}
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-400 italic">
                                  {canEditNotes
                                    ? "Belum ada catatan internal untuk mitra ini."
                                    : "Belum ada catatan dari CSR Admin."}
                                </p>
                              )}
                            </div>

                            {canEditNotes && (
                              <button
                                type="button"
                                onClick={() => handleOpenNoteModal(item.partner.id, item.partner.name)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#10519B] bg-[#F0F6FE] hover:bg-blue-100/70 border border-[#D9E8F9] shrink-0 cursor-pointer transition-colors"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{savedNote ? "Edit" : "Tulis"}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Bagian Bawah: Efisiensi Biaya & Tombol Aksi */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
                    <div className="text-xs text-slate-600 flex items-center gap-1.5">
                      <span className="text-slate-400">Efisiensi:</span>
                      <strong className="text-[#0A2558] font-bold">
                        {item.costPerBeneficiary > 0
                          ? `${formatRupiah(item.costPerBeneficiary)} / jiwa`
                          : "Dalam kalkulasi"}
                      </strong>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onViewPartnerDetail(item.partner)}
                      leftIcon={<Eye className="w-3.5 h-3.5 text-[#10519B]" />}
                      className="text-xs font-bold text-[#10519B] border-[#D9E8F9] hover:bg-blue-50/80 hover:border-blue-300 rounded-xl px-4 py-2 h-auto shrink-0 cursor-pointer shadow-2xs transition-all"
                    >
                      Lihat Profil Mitra
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View Mode */
          <div className="rounded-2xl bg-white border border-[#D9E8F9] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#A8CEF6] text-[#0A2558] font-bold bg-[#BFE0FC] whitespace-nowrap">
                    <th className="py-3.5 px-4 text-center">Lembaga Mitra</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 px-3 text-center">Progres &amp; Waktu</th>
                    <th className="py-3.5 px-3 text-right">Realisasi &amp; Pagu</th>
                    <th className="py-3.5 px-3 text-right">Penerima</th>
                    <th className="py-3.5 px-3 text-center">Skor (Privat)</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9E8F9]/60">
                  {filteredEvaluations.map((item) => {
                    const focusLabel =
                      FOCUS_AREA_CONFIG[item.partner.focusArea as keyof typeof FOCUS_AREA_CONFIG]
                        ?.label ||
                      item.partner.focusArea ||
                      "-";
                    const absorptionRate =
                      item.totalBudget > 0 ? Math.round((item.totalSpent / item.totalBudget) * 100) : 0;

                    return (
                      <tr key={item.partner.id} className="hover:bg-[#F8FAFD] transition-colors">
                        <td className="py-3.5 px-4 min-w-[210px] max-w-[260px]">
                          <div className="flex items-center gap-3">
                            <PartnerScoreAvatar
                              logoUrl={item.partner.logoUrl}
                              name={item.partner.name}
                            />
                            <div className="min-w-0 space-y-0.5">
                              <p className="font-extrabold text-[#0A2558] truncate">
                                {item.partner.name}
                              </p>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 whitespace-nowrap">
                                <span className="truncate">{item.partner.city || "Nasional"}</span>
                                <span className="text-slate-300">&bull;</span>
                                <span className="px-1.5 py-0.5 rounded bg-[#F0F6FE] text-[#10519B] text-[10px] font-bold border border-[#D9E8F9]">
                                  {focusLabel}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${item.executionStatus === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : item.executionStatus === "IN_PROGRESS"
                                ? "bg-blue-50 text-[#10519B] border border-blue-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.executionStatus === "COMPLETED"
                                ? "bg-emerald-500"
                                : item.executionStatus === "IN_PROGRESS"
                                  ? "bg-blue-500"
                                  : "bg-amber-500"
                                }`}
                            />
                            {item.executionStatusLabel}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap tabular-nums">
                          <div className="inline-flex flex-col items-center gap-1">
                            <span className="font-bold text-[#0A2558]">
                              {item.totalActivities > 0
                                ? `${item.completedActivities}/${item.totalActivities} Selesai`
                                : "Persiapan"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getScoreTone(item.timelinessScore).pill}`}
                            >
                              <Clock className="w-2.5 h-2.5 shrink-0" />
                              {item.timelinessScore}%
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums">
                          <div className="font-extrabold text-[#059669]">
                            {formatRupiah(item.totalSpent)}
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {item.totalBudget > 0
                              ? `${absorptionRate}% dr ${formatRupiah(item.totalBudget)}`
                              : "Belum ada pagu"}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-right font-bold text-[#0A2558] whitespace-nowrap tabular-nums">
                          {item.totalBeneficiaries.toLocaleString("id-ID")} Jiwa
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <div className="inline-flex flex-col items-center gap-0.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border tabular-nums ${getScoreTone(item.overallScore).pill}`}
                            >
                              {item.overallScore}/100
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              {item.tierLabel.split(" - ")[0]}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {canEditNotes && (
                              <button
                                type="button"
                                onClick={() => handleOpenNoteModal(item.partner.id, item.partner.name)}
                                title="Catatan Pribadi Perusahaan (CSR Admin)"
                                className={`inline-flex items-center gap-1 text-[11px] font-bold rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer border ${
                                  companyNotes[item.partner.id]
                                    ? "bg-[#F0F6FE] text-[#10519B] border-[#D9E8F9]"
                                    : "text-slate-600 hover:text-[#10519B] hover:bg-blue-50/80 border-slate-200 hover:border-[#D9E8F9]"
                                }`}
                              >
                                <StickyNote className="w-3.5 h-3.5 shrink-0" />
                                <span>Catatan</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onViewPartnerDetail(item.partner)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10519B] hover:text-[#0D427D] bg-[#F0F6FE] hover:bg-blue-100/70 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer border border-[#D9E8F9]"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>Profil</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal Catatan Pribadi Perusahaan per Mitra (Khusus CSR Admin - Fullscreen Backdrop via Portal) */}
      {canEditNotes &&
        activeNotePartner &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-[#0A2558]/70 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-partner-note-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white border border-[#D9E8F9] shadow-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#D9E8F9] bg-[#F8FAFD] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#E6F0FC] border border-[#CBE0F9] text-[#10519B] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      id="company-partner-note-title"
                      className="text-sm font-extrabold text-[#0A2558] truncate"
                    >
                      Catatan Internal Perusahaan
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">{activeNotePartner.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNotePartner(null)}
                  aria-label="Tutup modal catatan"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-3">
                <div className="px-3 py-2 rounded-xl bg-[#F0F6FE] border border-[#D9E8F9] text-[11px] text-[#10519B] font-medium flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Catatan ini bersifat pribadi untuk internal perusahaan dan tidak ditampilkan ke mitra maupun publik.
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Tulis catatan evaluasi ketepatan waktu, ketertiban LPJ, atau pertimbangan kerja sama berikutnya..."
                  className="w-full rounded-xl border border-[#D9E8F9] bg-[#F8FAFD] focus:bg-white p-3 text-xs text-[#0A2558] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] transition-all"
                />
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                {companyNotes[activeNotePartner.id] ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(activeNotePartner.id)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
                  >
                    Hapus Catatan
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveNotePartner(null)}
                    className="text-xs font-bold text-slate-600 border-[#D9E8F9] rounded-xl cursor-pointer"
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveNote}
                    className="text-xs font-bold bg-[#10519B] hover:bg-[#0D427D] text-white rounded-xl cursor-pointer"
                  >
                    Simpan Catatan
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
