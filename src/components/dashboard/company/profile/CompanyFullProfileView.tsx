"use client";

import React, { useState, useMemo } from "react";
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  Calendar,
  Star,
  Users,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  Clock,
  SquarePen,
  ArrowLeft,
  ExternalLink,
  FileText,
  Sparkles,
  Send,
  Download,
  Award,
  Briefcase,
  Camera,
  Layers,
  HeartHandshake,
  Coins,
  TrendingUp,
  Filter,
  Check,
  RotateCcw,
  ChevronDown,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilledKpiIcon } from "../../common/FilledKpiIcons";
import { Badge } from "@/components/ui/badge";
import { formatRupiah, formatDate, FOCUS_AREA_CONFIG } from "../helpers";
import { CsrLeaderItem, CompanyDetailedProfile } from "@/modules/companies/company.interface";
import { EditCompanyProfilePageView, ProfileCategoryTab } from "./EditCompanyProfilePageView";

interface CompanyFullProfileViewProps {
  company: CompanyDetailedProfile | any;
  programs?: any[];
  collaborations?: any[];
  isLoadingPrograms?: boolean;
  isOwner?: boolean;
  onBack?: () => void;
  onOpenChat?: () => void;
  onApplyOpportunity?: (opp: any) => void;
  onProfileUpdated?: (updated: CompanyDetailedProfile) => void;
}

export function CompanyFullProfileView({
  company,
  programs = [],
  collaborations = [],
  isLoadingPrograms = false,
  isOwner = false,
  onBack,
  onOpenChat,
  onApplyOpportunity,
  onProfileUpdated,
}: CompanyFullProfileViewProps) {
  const [currentCompany, setCurrentCompany] = useState(company);
  const [activeTab, setActiveTab] = useState<"about" | "programs" | "legal" | "leaders">("about");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editCategory, setEditCategory] = useState<ProfileCategoryTab>("info");
  const [isCompletenessDismissed, setIsCompletenessDismissed] = useState(false);

  // Filters for Portofolio Program CSR
  const [programStatusFilter, setProgramStatusFilter] = useState<string>("ALL");
  const [programFocusFilter, setProgramFocusFilter] = useState<string>("ALL");

  // Sync state if prop changes
  React.useEffect(() => {
    setCurrentCompany(company);
  }, [company]);

  const c = currentCompany;

  // Parse CSR Leaders from JSON or Array
  const csrLeaders: CsrLeaderItem[] = useMemo(() => {
    if (!c?.csrLeaders) return [];
    if (Array.isArray(c.csrLeaders)) return c.csrLeaders;
    try {
      return JSON.parse(c.csrLeaders);
    } catch {
      return [];
    }
  }, [c?.csrLeaders]);

  // Combined program list from props or company object
  const programList = useMemo(() => {
    if (programs && programs.length > 0) return programs;
    if (c?.programs && Array.isArray(c.programs)) return c.programs;
    return [];
  }, [programs, c?.programs]);

  // Combined collaborations list
  const collabList = useMemo(() => {
    if (collaborations && collaborations.length > 0) return collaborations;
    if (c?.collaborations && Array.isArray(c.collaborations)) return c.collaborations;
    return [];
  }, [collaborations, c?.collaborations]);

  // Helper to get friendly Indonesian label for focus areas
  const getFocusAreaLabel = (focusKey: string): string => {
    switch (focusKey) {
      case "PENDIDIKAN":
        return "Pendidikan & Literasi";
      case "KESEHATAN":
        return "Kesehatan Masyarakat";
      case "LINGKUNGAN":
        return "Lingkungan & Alam";
      case "PEMBERDAYAAN_EKONOMI":
      case "EKONOMI_UMKM":
        return "Pemberdayaan Ekonomi / UMKM";
      case "INFRASTRUKTUR_SOSIAL":
      case "INFRASTRUKTUR":
        return "Infrastruktur Sosial";
      case "TANGGAP_BENCANA":
        return "Tanggap Kemanusiaan & Bencana";
      case "LAINNYA":
        return "Inisiatif Lainnya";
      default:
        if (FOCUS_AREA_CONFIG[focusKey as keyof typeof FOCUS_AREA_CONFIG]) {
          return FOCUS_AREA_CONFIG[focusKey as keyof typeof FOCUS_AREA_CONFIG].label;
        }
        return focusKey;
    }
  };

  // Dynamic Focus Area options for filter dropdown
  const focusOptions = useMemo(() => {
    const baseOptions = [
      { value: "ALL", label: "Semua Fokus" },
      { value: "PENDIDIKAN", label: "Pendidikan & Literasi" },
      { value: "KESEHATAN", label: "Kesehatan Masyarakat" },
      { value: "LINGKUNGAN", label: "Lingkungan & Alam" },
    ];

    const added = new Set(baseOptions.map((o) => o.value));

    // Dynamically include other categories based on available program data
    programList.forEach((p: any) => {
      if (p.focusArea && !added.has(p.focusArea)) {
        added.add(p.focusArea);
        baseOptions.push({
          value: p.focusArea,
          label: getFocusAreaLabel(p.focusArea),
        });
      }
    });

    return baseOptions;
  }, [programList]);

  // Calculate administrative verification status based on actual legal documents & verification flags
  const adminVerification = useMemo(() => {
    const explicitStatus = (c?.verificationStatus || "").toUpperCase();
    const hasNib = Boolean(c?.nibNumber && c.nibNumber.trim().length > 3);
    const hasNpwp = Boolean(c?.npwpNumber && c.npwpNumber.trim().length > 3);
    const isSystemActive = c?.status === "ACTIVE" || !c?.status;

    if (explicitStatus === "VERIFIED" || (hasNib && hasNpwp && isSystemActive)) {
      return {
        status: "VERIFIED" as const,
        label: "Terverifikasi Administratif",
        badgeBg: "bg-emerald-50 border-emerald-200 text-[#159B75]",
        iconColor: "text-[#159B75]",
        icon: ShieldCheck,
        description: "Dokumen legalitas badan usaha (NIB & NPWP) telah terverifikasi sah dalam sistem SIPENA.",
      };
    }

    if (explicitStatus === "PENDING" || hasNib || hasNpwp) {
      return {
        status: "PENDING" as const,
        label: "Menunggu Verifikasi Legalitas",
        badgeBg: "bg-amber-50 border-amber-200 text-[#E8A23A]",
        iconColor: "text-[#E8A23A]",
        icon: Clock,
        description: "Dokumen legalitas sedang dalam proses peninjauan administratif oleh tim verifikator SIPENA.",
      };
    }

    return {
      status: "UNVERIFIED" as const,
      label: "Belum Terverifikasi Administratif",
      badgeBg: "bg-slate-100 border-slate-200 text-slate-700",
      iconColor: "text-slate-500",
      icon: ShieldAlert,
      description: "Perusahaan belum melengkapi dokumen legalitas resmi (NIB & NPWP) untuk verifikasi institusional.",
    };
  }, [c?.verificationStatus, c?.nibNumber, c?.npwpNumber, c?.status]);

  // Calculate profile completeness (measures public information completion, distinct from legal verification)
  const completeness = useMemo(() => {
    let score = 0;
    const missing: string[] = [];

    if (c?.name) score += 10;
    if (c?.tagline) score += 15;
    else missing.push("Tagline keberlanjutan");

    if (c?.logoUrl) score += 10;
    else missing.push("Logo resmi perusahaan");

    if (c?.coverUrl) score += 15;
    else missing.push("Foto sampul profil");

    if (c?.industry) score += 10;
    else missing.push("Sektor industri");

    if (c?.csrVision && c.csrVision.length > 30) score += 15;
    else missing.push("Visi & komitmen ESG / CSR");

    if (c?.nibNumber || c?.npwpNumber) score += 10;
    else missing.push("Nomor NIB / NPWP");

    if (c?.sustainabilityReportUrl) score += 10;
    else missing.push("Laporan Keberlanjutan (PDF)");

    if (csrLeaders.length > 0) score += 5;
    else missing.push("Kontak PIC / Tim CSR");

    return { score: Math.min(100, score), missing };
  }, [c, csrLeaders]);

  // Fallback backend metrics
  const fallbackMetrics = c?.metrics || {
    totalDisbursedBudget: 0,
    totalAllocatedBudget: 0,
    completedPrograms: 0,
    totalPrograms: 0,
    totalOpportunities: 0,
    totalPartnersEngaged: 0,
    averageRating: 0,
    totalReviews: 0,
  };

  // Compute live, accurate statistics from real data
  const realMetrics = useMemo(() => {
    if (programList.length > 0) {
      const totalAllocated = programList.reduce((acc: number, p: any) => acc + Number(p.budget || 0), 0);
      const totalRealized = programList.reduce((acc: number, p: any) => acc + Number(p.spentBudget || 0), 0);
      const completed = programList.filter((p: any) => p.status === "COMPLETED").length;

      // Calculate distinct partner organizations that actually collaborate
      const activeCollabPartners = collabList
        .filter((col: any) => col.status === "AGREED" || col.status === "ACTIVE")
        .map((col: any) => col.partnerId)
        .filter(Boolean);

      const activeProgramPartners = programList
        .filter((p: any) => p.status === "IN_PROGRESS" || p.status === "COMPLETED")
        .map((p: any) => p.partnerId)
        .filter(Boolean);

      const uniquePartners = new Set([...activeCollabPartners, ...activeProgramPartners]);
      const partnersCount = uniquePartners.size > 0 ? uniquePartners.size : (fallbackMetrics.totalPartnersEngaged || 0);

      return {
        totalRealizedBudget: totalRealized,
        totalAllocatedBudget: totalAllocated,
        completedPrograms: completed,
        totalPrograms: programList.length,
        totalPartnersEngaged: partnersCount,
        averageRating: fallbackMetrics.averageRating || 0,
        totalReviews: fallbackMetrics.totalReviews || 0,
      };
    }

    return {
      totalRealizedBudget: fallbackMetrics.totalDisbursedBudget || 0,
      totalAllocatedBudget: fallbackMetrics.totalAllocatedBudget || 0,
      completedPrograms: fallbackMetrics.completedPrograms || 0,
      totalPrograms: fallbackMetrics.totalPrograms || 0,
      totalPartnersEngaged: fallbackMetrics.totalPartnersEngaged || 0,
      averageRating: fallbackMetrics.averageRating || 0,
      totalReviews: fallbackMetrics.totalReviews || 0,
    };
  }, [programList, collabList, fallbackMetrics]);

  // Filtered programs for Tab 2
  const filteredPrograms = useMemo(() => {
    return programList.filter((p: any) => {
      const matchStatus = programStatusFilter === "ALL" || p.status === programStatusFilter;
      const matchFocus = programFocusFilter === "ALL" || p.focusArea === programFocusFilter;
      return matchStatus && matchFocus;
    });
  }, [programList, programStatusFilter, programFocusFilter]);

  // Filter activity status
  const isFilterActive = programStatusFilter !== "ALL" || programFocusFilter !== "ALL";

  // Reset filter handler
  const handleResetFilters = () => {
    setProgramStatusFilter("ALL");
    setProgramFocusFilter("ALL");
  };

  // Dynamic Empty State calculation according to business specifications
  const emptyStateContent = useMemo(() => {
    const isAllStatus = programStatusFilter === "ALL";
    const isAllFocus = programFocusFilter === "ALL";
    const isPlanned = programStatusFilter === "PLANNED";
    const isProgress = programStatusFilter === "IN_PROGRESS";
    const isCompleted = programStatusFilter === "COMPLETED";

    const currentFocusOption = focusOptions.find((o) => o.value === programFocusFilter);
    const focusLabel = currentFocusOption ? currentFocusOption.label : getFocusAreaLabel(programFocusFilter);

    // 1. Semua Status + Semua Fokus
    if (isAllStatus && isAllFocus) {
      return {
        title: "Belum Ada Program CSR",
        description: "Program CSR perusahaan akan ditampilkan di sini setelah tersedia.",
      };
    }

    // 2. Persiapan + Semua Fokus
    if (isPlanned && isAllFocus) {
      return {
        title: "Belum Ada Program dalam Tahap Persiapan",
        description: "Program yang telah disepakati dan sedang dipersiapkan akan ditampilkan di sini.",
      };
    }

    // 3. Sedang Berjalan + Semua Fokus
    if (isProgress && isAllFocus) {
      return {
        title: "Belum Ada Program yang Sedang Berjalan",
        description: "Program yang sedang dilaksanakan akan muncul di sini.",
      };
    }

    // 4. Selesai + Semua Fokus
    if (isCompleted && isAllFocus) {
      return {
        title: "Belum Ada Program yang Selesai",
        description: "Program yang telah menyelesaikan tahap pelaksanaan akan ditampilkan di sini.",
      };
    }

    // 5. Semua Status + Fokus Tertentu
    if (isAllStatus && !isAllFocus) {
      return {
        title: `Belum Ada Program ${focusLabel}`,
        description: "Belum tersedia program CSR dalam bidang ini. Coba pilih fokus lainnya.",
      };
    }

    // 6. Persiapan + Fokus Tertentu
    if (isPlanned && !isAllFocus) {
      return {
        title: `Belum Ada Program ${focusLabel} dalam Tahap Persiapan`,
        description: "Belum tersedia program persiapan dalam bidang ini. Coba sesuaikan filter untuk melihat program lainnya.",
      };
    }

    // 7. Sedang Berjalan + Fokus Tertentu
    if (isProgress && !isAllFocus) {
      return {
        title: `Belum Ada Program ${focusLabel} yang Sedang Berjalan`,
        description: "Belum tersedia program aktif dalam bidang ini. Coba sesuaikan filter untuk melihat program lainnya.",
      };
    }

    // 8. Selesai + Fokus Tertentu
    if (isCompleted && !isAllFocus) {
      return {
        title: `Belum Ada Program ${focusLabel} yang Selesai`,
        description: "Belum tersedia program selesai dalam bidang ini. Coba sesuaikan filter untuk melihat program lainnya.",
      };
    }

    // Fallback
    return {
      title: `Belum Ada Program ${focusLabel}`,
      description: "Belum tersedia program yang sesuai dengan filter yang dipilih. Coba sesuaikan filter lainnya.",
    };
  }, [programStatusFilter, programFocusFilter, focusOptions]);

  const openOpportunities = c?.openOpportunities || [];

  const handleSuccessUpdate = (updated: any) => {
    setCurrentCompany(updated);
    if (onProfileUpdated) onProfileUpdated(updated);
  };

  if (isEditingProfile) {
    return (
      <EditCompanyProfilePageView
        company={currentCompany}
        initialCategory={editCategory}
        onBack={() => setIsEditingProfile(false)}
        onProfileUpdated={(updated) => {
          handleSuccessUpdate(updated);
          setIsEditingProfile(false);
        }}
      />
    );
  }

  if (!c) {
    return (
      <div className="py-20 text-center text-slate-400">
        <p className="text-sm">Data profil perusahaan tidak ditemukan.</p>
        {onBack && (
          <Button variant="outline" size="sm" onClick={onBack} className="mt-4">
            Kembali
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 animate-in fade-in">
      {/* Top Navigation Bar (When viewed by partner or has onBack) */}
      {onBack && (
        <div className="flex items-center justify-between gap-4 bg-white p-3.5 px-5 rounded-2xl border border-[#DCE5F0] shadow-2xs">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onBack}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            className="text-xs font-bold text-[#102C59]"
          >
            Kembali ke Halaman Sebelumnya
          </Button>

          <div className="flex items-center gap-2">
            {onOpenChat && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onOpenChat}
                leftIcon={<Send className="w-3.5 h-3.5 shrink-0" />}
                className="text-xs font-bold"
              >
                Kirim Pesan
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-[#DCE5F0] shadow-2xs overflow-hidden">
        {/* Cover Banner (Strict 1920 x 480 / 4:1 aspect ratio) */}
        <div className="relative aspect-[4/1] w-full bg-gradient-to-r from-[#102C59] via-[#1769B2] to-[#102C59] overflow-hidden">
          {c.coverUrl ? (
            <>
              <img
                src={c.coverUrl}
                alt={c.name}
                className="w-full h-full object-cover object-center block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102C59]/60 via-transparent to-transparent pointer-events-none" />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-blue-100/70 p-6 text-center">
              <Building2 className="w-10 h-10 text-white/40 mb-1.5" />
              <p className="text-xs text-white/80 font-medium">
                Belum ada foto sampul profil perusahaan
              </p>
            </div>
          )}

          {/* Quick Edit Cover Button if Owner */}
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                setEditCategory("branding");
                setIsEditingProfile(true);
              }}
              className="absolute top-4 right-4 px-3 py-2 rounded-xl bg-[#102C59]/75 hover:bg-[#102C59]/90 text-white backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-white/20 shadow-2xs"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Ganti Sampul</span>
            </button>
          )}
        </div>

        {/* Profile Info Header Bar */}
        <div className="px-6 sm:px-8 pb-7 pt-0 relative">
          {/* Avatar / Logo (Overlapping Banner) */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 sm:-mt-16 mb-4">
            <div className="relative group">
              <div
                className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-xl overflow-hidden shrink-0 flex items-center justify-center font-black text-2xl sm:text-3xl ${
                  c.logoUrl ? "bg-white" : "bg-gradient-to-br from-[#102C59] to-[#1769B2] text-white"
                }`}
              >
                {c.logoUrl ? (
                  <img
                    src={c.logoUrl}
                    alt={c.name}
                    className="w-full h-full object-contain p-1.5"
                  />
                ) : (
                  c.name?.substring(0, 2).toUpperCase() || "CP"
                )}
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setEditCategory("branding");
                    setIsEditingProfile(true);
                  }}
                  className="absolute bottom-1 right-1 p-2 bg-[#1769B2] hover:bg-[#102C59] text-white rounded-full shadow-md transition-transform active:scale-95 cursor-pointer"
                  title="Ganti Logo Perusahaan"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Action Buttons Top-Right */}
            <div className="flex items-center gap-2.5 self-end sm:self-auto w-full sm:w-auto justify-end">
              {isOwner ? (
                <>
                  {completeness.score < 100 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("about");
                        setIsCompletenessDismissed(false);
                      }}
                      className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-xl bg-[#EAF2FC] border border-[#DCE5F0] text-[#1769B2] hover:bg-[#EAF2FC]/80 transition-all text-xs font-bold cursor-pointer shadow-2xs"
                      title="Lihat status kelengkapan profil organisasi"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#1769B2]" />
                      <span>{completeness.score}% Lengkap</span>
                    </button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditCategory("info");
                      setIsEditingProfile(true);
                    }}
                    leftIcon={<SquarePen className="w-4 h-4 text-[#1769B2] shrink-0" strokeWidth={1.75} />}
                    className="text-xs font-bold text-[#102C59]"
                  >
                    Edit Profil Perusahaan
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  {onOpenChat && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={onOpenChat}
                      leftIcon={<Send className="w-4 h-4 shrink-0" />}
                      className="text-xs font-bold"
                    >
                      Kirim Pesan
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Name & Dynamic Administrative Verification Status */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-[#102C59] tracking-tight">
                {c.name}
              </h1>
              
              {/* Administrative Verification Badge (Calculated from actual data) */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold shadow-2xs ${adminVerification.badgeBg}`}
                title={adminVerification.description}
              >
                <adminVerification.icon className={`w-4 h-4 ${adminVerification.iconColor}`} />
                <span>{adminVerification.label}</span>
              </div>
            </div>

            {c.tagline ? (
              <p className="text-sm sm:text-base font-normal text-slate-600 leading-snug max-w-3xl">
                {c.tagline}
              </p>
            ) : (
              <p className="text-xs text-slate-400 italic">
                {isOwner
                  ? "Tambahkan slogan atau fokus komitmen keberlanjutan perusahaan Anda..."
                  : "Perusahaan Penyelenggara Program CSR & Keberlanjutan."}
              </p>
            )}

            {/* Quick Metadata Chips */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-3 pt-2 text-xs font-medium">
              {c.industry && (
                <span className="flex items-center gap-1.5 text-[#102C59] font-bold bg-[#EAF2FC] border border-[#DCE5F0] px-3 py-1 rounded-xl">
                  <Briefcase className="w-3.5 h-3.5 text-[#1769B2]" />
                  {c.industry}
                </span>
              )}

              {c.companySize && (
                <span className="flex items-center gap-1.5 text-[#102C59] font-semibold bg-[#EAF2FC] border border-[#DCE5F0] px-3 py-1 rounded-xl">
                  <Users className="w-3.5 h-3.5 text-[#1769B2]" />
                  {c.companySize}
                </span>
              )}

              {(c.city || c.province) && (
                <span className="flex items-center gap-1.5 text-slate-600 bg-white border border-[#DCE5F0] px-3 py-1 rounded-xl font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {[c.city, c.province].filter(Boolean).join(", ")}
                </span>
              )}

              {c.foundedYear && (
                <span className="flex items-center gap-1.5 text-slate-600 bg-white border border-[#DCE5F0] px-3 py-1 rounded-xl font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Berdiri {c.foundedYear}
                </span>
              )}

              {c.website && (
                <a
                  href={c.website.startsWith("http") ? c.website : `https://${c.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-white text-[#102C59] border border-[#DCE5F0] hover:bg-[#EAF2FC] hover:border-[#1769B2]/40 active:bg-blue-100/60 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all active:scale-[0.97]"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1769B2]" />
                  <span>Website Resmi</span>
                  <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
                </a>
              )}

              {c.linkedinUrl && (
                <a
                  href={c.linkedinUrl.startsWith("http") ? c.linkedinUrl : `https://${c.linkedinUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-white text-[#102C59] border border-[#DCE5F0] hover:bg-[#EAF2FC] hover:border-[#1769B2]/40 active:bg-blue-100/60 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all active:scale-[0.97]"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#1769B2]" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Live Impact Highlight Metrics Cards (Standar Modern Enterprise Dashboard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 w-full">
        {/* KPI 1: Realisasi Anggaran CSR */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">
              Realisasi Anggaran CSR
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Coins} className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {formatRupiah(realMetrics.totalRealizedBudget)}
            </div>
            <p
              className="text-xs text-blue-100/90 pt-1 truncate font-medium"
              title={
                realMetrics.totalAllocatedBudget > 0
                  ? `Alokasi Anggaran: ${formatRupiah(realMetrics.totalAllocatedBudget)}`
                  : "Pengeluaran dana program terealisasi"
              }
            >
              {realMetrics.totalAllocatedBudget > 0
                ? `Alokasi: ${formatRupiah(realMetrics.totalAllocatedBudget)}`
                : "Dana program terealisasi"}
            </p>
          </div>
        </div>

        {/* KPI 2: Program Selesai */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">
              Program Selesai
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Award} className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {realMetrics.completedPrograms}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Dari {realMetrics.totalPrograms} total program terkelola
            </p>
          </div>
        </div>

        {/* KPI 3: Mitra Berkolaborasi */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">
              Mitra Berkolaborasi
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={HeartHandshake} className="w-4 h-4 text-rose-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {realMetrics.totalPartnersEngaged} Mitra
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              {realMetrics.totalPartnersEngaged > 0
                ? "Organisasi mitra pelaksana resmi"
                : "Belum ada kemitraan aktif"}
            </p>
          </div>
        </div>

        {/* KPI 4: Penilaian Penerima Manfaat */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">
              Penilaian Penerima Manfaat
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Star className="w-4 h-4 fill-amber-300 text-amber-300" aria-hidden="true" />
            </div>
          </div>
          <div className="space-y-1">
            {realMetrics.totalReviews > 0 && realMetrics.averageRating > 0 ? (
              <>
                <div className="flex items-baseline gap-1.5 leading-none">
                  <span className="text-2xl sm:text-[28px] font-black text-white tracking-tight tabular-nums drop-shadow-2xs">
                    {realMetrics.averageRating.toFixed(1)}
                  </span>
                  <span className="text-xs font-bold text-blue-100/90">/ 5.0</span>
                </div>
                <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
                  Berdasarkan {realMetrics.totalReviews} ulasan masyarakat
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl sm:text-[28px] font-black text-white/70 tracking-tight leading-none">
                  -
                </div>
                <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
                  Belum ada evaluasi penerima manfaat
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile Detail Pill Tabs & Clean Card Body */}
      <div className="space-y-5">
        <div
          className="flex items-center gap-2 overflow-x-auto max-w-full pb-1"
          role="tablist"
          aria-label="Detail profil perusahaan"
        >
          {[
            { id: "about" as const, label: "Profil & Informasi", icon: Building2 },
            { id: "programs" as const, label: "Portofolio Program CSR", count: programList.length, icon: Layers },
            { id: "legal" as const, label: "Legalitas & Dokumen", icon: ShieldCheck },
            { id: "leaders" as const, label: "Tim Pengelola CSR", count: csrLeaders.length, icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 shrink-0 whitespace-nowrap px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]/30 ${
                  isSelected
                    ? "bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] text-white border-transparent shadow-xs"
                    : "bg-white text-[#0A2558] border border-[#CBE7FD] hover:bg-[#EDF6FF] hover:border-[#93C5FD] shadow-2xs"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#10519B]"}`} />
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-[#EDF6FF] text-[#10519B] border border-[#CBE7FD]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl border border-[#DCE5F0] shadow-2xs overflow-hidden">
          {/* Tab Body */}
          <div className="p-6 sm:p-8">
            {/* TAB 1: PROFIL & INFORMASI PERUSAHAAN */}
            {activeTab === "about" && (
              <div className="space-y-8 animate-in fade-in duration-150">
                {/* Profile Completeness Bar (Owner Only) - Soft Blue Surface Refined */}
                {isOwner && completeness.score < 100 && !isCompletenessDismissed && (
                  <div className="p-5 rounded-2xl bg-[#EAF2FC] border border-[#DCE5F0] space-y-3 relative overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#1769B2]" />
                        <span className="text-xs sm:text-sm font-bold text-[#102C59]">
                          Kelengkapan Profil Organisasi
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#1769B2] bg-white border border-[#DCE5F0] px-2.5 py-0.5 rounded-full tabular-nums shadow-2xs">
                          {completeness.score}% Lengkap
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsCompletenessDismissed(true)}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#102C59] hover:bg-white transition cursor-pointer"
                          title="Sembunyikan sementara"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      Lengkapi informasi publik perusahaan untuk membangun transparansi di hadapan mitra CSR (terpisah dari validasi dokumen legal NIB &amp; NPWP).
                    </p>

                    <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-[#DCE5F0]/60">
                      <div
                        className="bg-gradient-to-r from-[#1769B2] to-[#102C59] h-full rounded-full transition-all duration-500"
                        style={{ width: `${completeness.score}%` }}
                      />
                    </div>

                    {completeness.missing.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                        <span className="text-slate-500 font-semibold">Lengkapi:</span>
                        {completeness.missing.slice(0, 3).map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              if (item.includes("Logo") || item.includes("sampul") || item.includes("Tagline")) {
                                setEditCategory("branding");
                              } else if (item.includes("ESG") || item.includes("CSR")) {
                                setEditCategory("csr");
                              } else if (item.includes("NIB") || item.includes("Laporan")) {
                                setEditCategory("legal");
                              } else {
                                setEditCategory("info");
                              }
                              setIsEditingProfile(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#DCE5F0] text-[#1769B2] hover:text-[#102C59] hover:bg-white hover:border-[#1769B2]/50 text-xs font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
                          >
                            <span>+ {item}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Visi & Komitmen ESG */}
                {c.csrVision && (
                  <div className="p-5 rounded-2xl bg-[#EAF2FC]/50 border border-[#DCE5F0] space-y-2">
                    <div className="flex items-center gap-2 text-[#1769B2] text-xs font-bold">
                      <Award className="w-4 h-4 text-[#1769B2]" />
                      <span>Visi &amp; Komitmen Keberlanjutan (ESG Vision)</span>
                    </div>
                    <p className="text-sm sm:text-base text-[#102C59] leading-relaxed font-medium italic text-justify">
                      &ldquo;{c.csrVision}&rdquo;
                    </p>
                  </div>
                )}

                {/* Deskripsi Profil */}
                <div className="space-y-2.5">
                  <h3 className="text-base font-bold text-[#102C59]">
                    Profil Perusahaan &amp; Latar Belakang
                  </h3>
                  {c.description ? (
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line text-justify">
                      {c.description}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Belum ada narasi profil perusahaan yang ditambahkan.
                    </p>
                  )}
                </div>

                {/* Detail Kontak & Domisili Resmi */}
                <div className="pt-6 border-t border-[#DCE5F0]">
                  <h4 className="text-xs font-bold text-[#102C59] mb-4 uppercase tracking-wider">
                    Informasi Domisili &amp; Kontak Resmi
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-[#EAF2FC]/50 border border-[#DCE5F0] space-y-1.5 hover:border-[#1769B2]/30 transition-colors">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#1769B2]" /> Email Resmi
                      </span>
                      <span className="font-bold text-[#102C59] text-xs sm:text-sm block break-words">
                        {c.email || "-"}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#EAF2FC]/50 border border-[#DCE5F0] space-y-1.5 hover:border-[#1769B2]/30 transition-colors">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#1769B2]" /> Telepon
                      </span>
                      <span className="font-bold text-[#102C59] text-xs sm:text-sm block">
                        {c.phone || "-"}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#EAF2FC]/50 border border-[#DCE5F0] space-y-1.5 hover:border-[#1769B2]/30 transition-colors">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1769B2]" /> Kantor Pusat
                      </span>
                      <span className="font-bold text-[#102C59] text-xs sm:text-sm block break-words">
                        {c.address ? `${c.address}, ${c.city || ""}` : [c.city, c.province].filter(Boolean).join(", ") || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          {/* TAB 2: PORTOFOLIO PROGRAM CSR (Filter & Dynamic Empty State) */}
          {activeTab === "programs" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#102C59]">
                    Portofolio Pelaksanaan Program CSR
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daftar program CSR yang terencana, aktif berjalan, dan telah selesai, mencakup kontribusi pilar SDGs/ESG.
                  </p>
                </div>

                {/* Filter Controls: Status Program & Fokus Program */}
                <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
                  {/* Status Program Filter */}
                  <div className="relative flex-1 sm:w-48 sm:flex-initial">
                    <select
                      value={programStatusFilter}
                      onChange={(e) => setProgramStatusFilter(e.target.value)}
                      aria-label="Filter Status Program"
                      className="w-full h-[38px] pl-3.5 pr-9 text-xs font-semibold rounded-xl border border-[#DCE5F0] bg-white text-[#102C59] shadow-2xs hover:border-[#1769B2]/40 focus:outline-none focus:ring-2 focus:ring-[#1769B2]/20 focus:border-[#1769B2] transition-all appearance-none cursor-pointer"
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="PLANNED">Persiapan</option>
                      <option value="IN_PROGRESS">Sedang Berjalan</option>
                      <option value="COMPLETED">Selesai</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Fokus Program Filter */}
                  <div className="relative flex-1 sm:w-48 sm:flex-initial">
                    <select
                      value={programFocusFilter}
                      onChange={(e) => setProgramFocusFilter(e.target.value)}
                      aria-label="Filter Fokus Program"
                      className="w-full h-[38px] pl-3.5 pr-9 text-xs font-semibold rounded-xl border border-[#DCE5F0] bg-white text-[#102C59] shadow-2xs hover:border-[#1769B2]/40 focus:outline-none focus:ring-2 focus:ring-[#1769B2]/20 focus:border-[#1769B2] transition-all appearance-none cursor-pointer truncate"
                    >
                      {focusOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Program Cards List / Loading State / Dynamic Empty State */}
              {isLoadingPrograms ? (
                <div className="py-14 text-center rounded-2xl border border-[#DCE5F0] bg-[#EAF2FC]/20 flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 rounded-full border-2 border-[#1769B2] border-t-transparent animate-spin" />
                  <p className="text-xs font-medium text-slate-500">Memuat data portofolio program CSR...</p>
                </div>
              ) : filteredPrograms.length === 0 ? (
                /* Dynamic Empty State Container */
                <div className="py-12 sm:py-14 px-6 text-center rounded-2xl border border-dashed border-[#DCE5F0] bg-[#EAF2FC]/30 space-y-3">
                  <Layers className="w-9 h-9 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#102C59]">
                      {emptyStateContent.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                      {emptyStateContent.description}
                    </p>
                  </div>

                  {/* Reset Filter Button: Only shown if at least one filter is active */}
                  {isFilterActive && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white border border-[#DCE5F0] text-[#102C59] hover:bg-[#EAF2FC] hover:border-[#1769B2]/40 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#1769B2]" />
                        <span>Reset Filter</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPrograms.map((program: any) => {
                    const focusConfig = FOCUS_AREA_CONFIG[program.focusArea as keyof typeof FOCUS_AREA_CONFIG] || {
                      label: getFocusAreaLabel(program.focusArea),
                      variant: "slate" as const,
                    };

                    const statusBadgeConfig = (() => {
                      switch (program.status) {
                        case "COMPLETED":
                          return { label: "Selesai", bg: "bg-emerald-50 text-emerald-800 border-emerald-200" };
                        case "IN_PROGRESS":
                          return { label: "Sedang Berjalan", bg: "bg-blue-50 text-blue-800 border-blue-200" };
                        case "PLANNED":
                          return { label: "Persiapan", bg: "bg-amber-50 text-amber-800 border-amber-200" };
                        case "ON_HOLD":
                          return { label: "Ditunda", bg: "bg-slate-100 text-slate-700 border-slate-200" };
                        default:
                          return { label: program.status, bg: "bg-slate-100 text-slate-700 border-slate-200" };
                      }
                    })();

                    return (
                      <div
                        key={program.id}
                        className="p-5 rounded-2xl border border-[#DCE5F0] bg-white hover:border-[#1769B2]/40 hover:shadow-xs transition-all flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          {/* Top Badges: Focus Area (SDGs/ESG) & Status */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <Badge variant={focusConfig.variant} size="sm">
                              {focusConfig.label}
                            </Badge>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusBadgeConfig.bg}`}
                            >
                              {statusBadgeConfig.label}
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="font-extrabold text-[#102C59] text-sm leading-snug">
                            {program.title}
                          </h4>

                          {/* Description */}
                          {program.description && (
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {program.description}
                            </p>
                          )}

                          {/* Partner name if collaborating */}
                          {program.partnerName && (
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium bg-[#EAF2FC]/40 border border-[#DCE5F0] p-2 rounded-xl">
                              <HeartHandshake className="w-3.5 h-3.5 text-[#1769B2] shrink-0" />
                              <span className="truncate">Mitra: <strong>{program.partnerName}</strong></span>
                            </div>
                          )}

                          {/* Financial Realization vs Allocation */}
                          <div className="p-2.5 rounded-xl bg-[#EAF2FC]/30 border border-[#DCE5F0] space-y-1 text-xs">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-medium">Realisasi Anggaran:</span>
                              <span className="font-bold text-[#159B75]">
                                {formatRupiah(program.spentBudget || 0)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400 font-medium">Alokasi Total:</span>
                              <span className="font-semibold text-[#102C59]">
                                {formatRupiah(program.budget)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer: Location & Beneficiaries */}
                        <div className="pt-3 border-t border-[#DCE5F0] flex items-center justify-between text-xs text-slate-500">
                          <span className="flex items-center gap-1 text-[11px]">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {[program.targetCity, program.targetProvince].filter(Boolean).join(", ") || "Lokasi belum ditentukan"}
                          </span>

                          {(program.actualBeneficiaries || program.targetBeneficiaries) && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              {program.actualBeneficiaries || program.targetBeneficiaries} Penerima
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Peluang Kolaborasi Terbuka */}
              {!isOwner && openOpportunities.length > 0 && (
                <div className="pt-8 border-t border-[#DCE5F0] space-y-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#102C59]">
                      Peluang Kolaborasi yang Sedang Dibuka ({openOpportunities.length})
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Inisiatif CSR terbuka yang dapat diajukan proposal oleh calon mitra pelaksana.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {openOpportunities.map((opp: any) => {
                      const focusConfig = FOCUS_AREA_CONFIG[opp.focusArea as keyof typeof FOCUS_AREA_CONFIG] || {
                        label: getFocusAreaLabel(opp.focusArea),
                        variant: "slate" as const,
                      };

                      return (
                        <div
                          key={opp.id}
                          className="p-5 rounded-2xl border border-[#DCE5F0] bg-white hover:border-[#1769B2]/40 hover:shadow-xs transition-all flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <Badge variant={focusConfig.variant} size="sm">
                                {focusConfig.label}
                              </Badge>
                              <span className="text-[11px] font-bold text-[#159B75] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                {opp.budget && parseFloat(opp.budget) > 0 ? formatRupiah(opp.budget) : "Menyesuaikan Proposal"}
                              </span>
                            </div>

                            <h5 className="font-extrabold text-[#102C59] text-sm leading-snug">
                              {opp.title}
                            </h5>

                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {opp.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#DCE5F0] flex items-center justify-between text-xs text-slate-500">
                            <span className="flex items-center gap-1 text-[11px]">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {[opp.city, opp.province].filter(Boolean).join(", ") || "Lokasi belum ditentukan"}
                            </span>

                            {onApplyOpportunity && (
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => onApplyOpportunity(opp)}
                                className="text-xs font-semibold py-1 px-3"
                              >
                                Ajukan Proposal
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LEGALITAS & DOKUMEN */}
          {activeTab === "legal" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Administrative Verification Banner */}
              <div className={`p-5 rounded-2xl border flex items-start gap-3.5 ${adminVerification.badgeBg}`}>
                <adminVerification.icon className={`w-5 h-5 shrink-0 mt-0.5 ${adminVerification.iconColor}`} />
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm">
                    Status Verifikasi Administratif: {adminVerification.label}
                  </h4>
                  <p className="text-xs leading-relaxed opacity-90">
                    {adminVerification.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* NIB Card */}
                <div className="p-5 rounded-2xl bg-[#EAF2FC]/30 border border-[#DCE5F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#159B75]" />
                      Nomor Induk Berusaha (NIB OSS)
                    </span>
                    <Badge variant={c.nibNumber ? "emerald" : "slate"} size="sm">
                      {c.nibNumber ? "Terdaftar" : "Belum Ada"}
                    </Badge>
                  </div>
                  <span className="text-base font-extrabold text-[#102C59] block font-mono">
                    {c.nibNumber || "Belum dicantumkan"}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Dokumen legalitas berusaha resmi Republik Indonesia.
                  </p>
                </div>

                {/* NPWP Card */}
                <div className="p-5 rounded-2xl bg-[#EAF2FC]/30 border border-[#DCE5F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#1769B2]" />
                      NPWP Perusahaan
                    </span>
                    <Badge variant={c.npwpNumber ? "blue" : "slate"} size="sm">
                      {c.npwpNumber ? "Wajib Pajak" : "Belum Ada"}
                    </Badge>
                  </div>
                  <span className="text-base font-extrabold text-[#102C59] block font-mono">
                    {c.npwpNumber || "Belum dicantumkan"}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Nomor Pokok Wajib Pajak badan hukum terdaftar.
                  </p>
                </div>
              </div>

              {/* Sustainability Report Download Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#EAF2FC]/40 border border-[#DCE5F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#102C59] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-[#102C59] text-sm sm:text-base">
                      Laporan Keberlanjutan &amp; Dampak ESG (Sustainability Report)
                    </h4>
                    <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                      Laporan resmi tahunan yang memuat rekam jejak dampak sosial, tata kelola lingkungan, dan transparansi penyaluran dana program CSR.
                    </p>
                  </div>
                </div>

                {c.sustainabilityReportUrl ? (
                  <a
                    href={c.sustainabilityReportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1769B2] hover:bg-[#102C59] text-white font-semibold text-xs transition-all shrink-0 cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh Laporan (PDF)</span>
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-slate-400 italic shrink-0">
                    Laporan belum diunggah
                  </span>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: TIM PENGELOLA CSR */}
          {activeTab === "leaders" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#102C59]">
                    Tim Pengelola &amp; Penanggung Jawab CSR
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Penanggung jawab inisiatif kemitraan dan koordinasi teknis program CSR perusahaan.
                  </p>
                </div>
              </div>

              {csrLeaders.length === 0 ? (
                <div className="py-12 text-center rounded-2xl border border-dashed border-[#DCE5F0] bg-[#EAF2FC]/30">
                  <Users className="w-9 h-9 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#102C59]">
                    Belum ada kontak tim pengelola yang dicantumkan
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    {isOwner
                      ? "Tambahkan kontak person atau pimpinan CSR perusahaan Anda agar mitra pelaksana dapat berkomunikasi secara langsung."
                      : "Perusahaan belum mencantumkan PIC tim CSR publik."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {csrLeaders.map((leader, idx) => (
                    <div
                      key={leader.id || idx}
                      className="p-5 rounded-2xl border border-[#DCE5F0] bg-white hover:border-[#1769B2]/40 hover:shadow-xs transition-all space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#102C59] text-white flex items-center justify-center font-bold text-base overflow-hidden shrink-0">
                          {leader.photoUrl ? (
                            <img
                              src={leader.photoUrl}
                              alt={leader.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            leader.name?.substring(0, 1).toUpperCase() || "P"
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#102C59] text-sm truncate">
                            {leader.name}
                          </h4>
                          <span className="text-[11px] font-semibold text-[#1769B2] block truncate">
                            {leader.role}
                          </span>
                        </div>
                      </div>

                      {(leader.email || leader.phone) && (
                        <div className="pt-2 border-t border-[#DCE5F0] space-y-1 text-xs text-slate-500">
                          {leader.email && (
                            <div className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{leader.email}</span>
                            </div>
                          )}
                          {leader.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{leader.phone}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </div>


    </div>
  );
}
