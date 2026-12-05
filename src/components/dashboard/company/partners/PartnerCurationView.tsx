"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  RefreshCw,
  HeartHandshake,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Eye,
  Send,
  Building2,
  Briefcase,
  RotateCcw,
  FileCheck,
  Clock,
  Sprout,
  GraduationCap,
  HeartPulse,
  TrendingUp,
  Sparkles,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { csrFocusAreaEnum } from "@/db/schema/csr-focus-areas";
import { PartnerItem } from "../types";

interface PartnerCurationViewProps {
  partners: PartnerItem[];
  isLoading: boolean;
  focusFilter: string;
  onFocusFilterChange: (focus: string) => void;
  onRefresh: () => void;
  onViewPartnerDetail: (partner: PartnerItem) => void;
  onInvitePitch?: (partner: PartnerItem) => void;
  onInvitePartner?: (partner: PartnerItem) => void;
  isLoadingDetail?: boolean;
  isManagement?: boolean;
}

// Config theme per focus area with vibrant corporate colors, gradients, and icons
export const FOCUS_THEMES: Record<
  string,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
    activeBg: string;
    lightBg: string;
    borderColor: string;
    textColor: string;
    accentColor: string;
  }
> = {
  LINGKUNGAN: {
    label: "Lingkungan & Alam",
    icon: Sprout,
    gradient: "from-emerald-600 via-teal-600 to-emerald-800",
    activeBg: "bg-emerald-600",
    lightBg: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
    accentColor: "#059669",
  },
  PENDIDIKAN: {
    label: "Pendidikan & Literasi",
    icon: GraduationCap,
    gradient: "from-blue-600 via-sky-600 to-[#0A2558]",
    activeBg: "bg-blue-600",
    lightBg: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    accentColor: "#0E60A1",
  },
  KESEHATAN: {
    label: "Kesehatan Masyarakat",
    icon: HeartPulse,
    gradient: "from-rose-500 via-pink-600 to-rose-700",
    activeBg: "bg-rose-600",
    lightBg: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
    accentColor: "#E11D48",
  },
  PEMBERDAYAAN_EKONOMI: {
    label: "Pemberdayaan Ekonomi",
    icon: TrendingUp,
    gradient: "from-amber-500 via-orange-500 to-amber-700",
    activeBg: "bg-amber-600",
    lightBg: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-800",
    accentColor: "#D97706",
  },
  INFRASTRUKTUR_SOSIAL: {
    label: "Infrastruktur Sosial",
    icon: Building2,
    gradient: "from-purple-600 via-indigo-600 to-slate-900",
    activeBg: "bg-purple-600",
    lightBg: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    accentColor: "#7C3AED",
  },
  TANGGAP_BENCANA: {
    label: "Tanggap Bencana",
    icon: ShieldAlert,
    gradient: "from-red-600 via-rose-600 to-red-800",
    activeBg: "bg-red-600",
    lightBg: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    accentColor: "#DC2626",
  },
  LAINNYA: {
    label: "Inisiatif Lainnya",
    icon: Sparkles,
    gradient: "from-[#0E60A1] via-[#10519B] to-[#0A2558]",
    activeBg: "bg-[#0E60A1]",
    lightBg: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-[#0E60A1]",
    accentColor: "#0E60A1",
  },
};

// Fallback Logo Component with Error Handling
function PartnerLogo({
  logoUrl,
  name,
  fallbackBg = "bg-blue-50",
  fallbackText = "text-[#0E60A1]",
}: {
  logoUrl?: string | null;
  name: string;
  fallbackBg?: string;
  fallbackText?: string;
}) {
  const [hasError, setHasError] = useState(false);

  const initials = useMemo(() => {
    if (!name) return "MP";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }, [name]);

  if (logoUrl && !hasError) {
    return (
      <img
        src={logoUrl}
        alt={name}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover rounded-xl"
      />
    );
  }

  return (
    <div
      className={`w-full h-full ${fallbackBg} ${fallbackText} flex items-center justify-center font-bold text-sm tracking-wide select-none`}
    >
      {initials}
    </div>
  );
}

// Themed Banner Cover for each Partner Card
function PartnerCardCover({
  coverUrl,
  partnerName,
  theme,
  hasLegal,
  hasNpwp,
}: {
  coverUrl?: string | null;
  partnerName: string;
  theme: (typeof FOCUS_THEMES)[keyof typeof FOCUS_THEMES];
  hasLegal: boolean;
  hasNpwp: boolean;
}) {
  const [hasError, setHasError] = useState(false);
  const Icon = theme.icon;

  return (
    <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100 select-none">
      {coverUrl && !hasError ? (
        <>
          <img
            src={coverUrl}
            alt={partnerName}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/25 pointer-events-none" />
        </>
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${theme.gradient} relative overflow-hidden flex items-center justify-end pr-5`}
        >
          {/* Subtle Watermark Icon */}
          <Icon className="w-28 h-28 text-white/10 absolute -right-3 -bottom-3 pointer-events-none group-hover:scale-110 transition-transform duration-300" />
          {/* Subtle Radial Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.25),transparent_70%)] pointer-events-none" />
        </div>
      )}

      {/* Floating Badges on Banner */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        {/* Verification Status Pill */}
        {hasLegal && hasNpwp ? (
          <span
            title="Dokumen Administratif Lengkap (SK Kemenkumham & NPWP tercatat)"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-emerald-700 shadow-2xs backdrop-blur-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Terverifikasi</span>
          </span>
        ) : hasLegal || hasNpwp ? (
          <span
            title="Sebagian berkas administratif tercatat"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-sky-700 shadow-2xs backdrop-blur-xs"
          >
            <FileCheck className="w-3.5 h-3.5 text-sky-600" />
            <span>Dokumen Sebagian</span>
          </span>
        ) : (
          <span
            title="Dokumen dalam pemeriksaan atau belum dilengkapi"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-slate-700 shadow-2xs backdrop-blur-xs"
          >
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Tahap Kurasi</span>
          </span>
        )}

        {/* Focus Area Pill */}
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-slate-800 shadow-2xs backdrop-blur-xs">
          <Icon className="w-3 h-3 text-slate-600" />
          <span>{theme.label}</span>
        </span>
      </div>
    </div>
  );
}

// Helper to safely parse past activities
function getPastActivitiesCount(partner: PartnerItem): number {
  if (!partner.pastActivities) return 0;
  if (Array.isArray(partner.pastActivities)) return partner.pastActivities.length;
  try {
    const parsed = JSON.parse(partner.pastActivities as string);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function PartnerCurationView({
  partners,
  isLoading,
  focusFilter,
  onFocusFilterChange,
  onRefresh,
  onViewPartnerDetail,
  onInvitePitch,
  onInvitePartner,
  isLoadingDetail = false,
  isManagement = false,
}: PartnerCurationViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [docStatusFilter, setDocStatusFilter] = useState<"ALL" | "COMPLETE" | "PARTIAL" | "INCOMPLETE">("ALL");

  // Handler for invite action (supporting both prop names)
  const handleInvite = (partner: PartnerItem) => {
    if (isManagement) return;
    if (onInvitePartner) {
      onInvitePartner(partner);
    } else if (onInvitePitch) {
      onInvitePitch(partner);
    }
  };

  // Distinct regions derived from actual database data
  const availableRegions = useMemo(() => {
    const list = Array.isArray(partners) ? partners : [];
    const regionSet = new Set<string>();
    list.forEach((p) => {
      const region = p.province || p.city;
      if (region && region.trim()) {
        regionSet.add(region.trim());
      }
    });
    return Array.from(regionSet).sort((a, b) => a.localeCompare(b));
  }, [partners]);

  // Dynamic counts per focus area for quick filter pills
  const focusCounts = useMemo(() => {
    const list = Array.isArray(partners) ? partners : [];
    const counts: Record<string, number> = { ALL: list.length };
    list.forEach((p) => {
      if (p.focusArea) {
        counts[p.focusArea] = (counts[p.focusArea] || 0) + 1;
      }
    });
    return counts;
  }, [partners]);

  // Check if any secondary filter is active
  const isSecondaryFiltered = useMemo(() => {
    return (
      searchQuery.trim().length > 0 ||
      regionFilter !== "ALL" ||
      docStatusFilter !== "ALL"
    );
  }, [searchQuery, regionFilter, docStatusFilter]);

  // Reset secondary filters (search, region, doc status)
  const handleResetSecondaryFilters = () => {
    setSearchQuery("");
    setRegionFilter("ALL");
    setDocStatusFilter("ALL");
  };

  // Reset all filters including focus area
  const handleResetAllFilters = () => {
    setSearchQuery("");
    setRegionFilter("ALL");
    setDocStatusFilter("ALL");
    onFocusFilterChange("ALL");
  };

  // Interconnected filtering across search, focus area, region, and document check
  const filteredPartners = useMemo(() => {
    const list = Array.isArray(partners) ? partners : [];

    return list.filter((p) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = p.name?.toLowerCase().includes(q);
        const matchTagline = p.tagline?.toLowerCase().includes(q);
        const matchDesc = p.description?.toLowerCase().includes(q);
        const matchCity = p.city?.toLowerCase().includes(q);
        const matchProvince = p.province?.toLowerCase().includes(q);
        const matchFocus = FOCUS_THEMES[p.focusArea]?.label?.toLowerCase().includes(q);
        if (!matchName && !matchTagline && !matchDesc && !matchCity && !matchProvince && !matchFocus) {
          return false;
        }
      }

      // 2. Focus Area Filter
      if (focusFilter !== "ALL" && p.focusArea !== focusFilter) {
        return false;
      }

      // 3. Region Filter
      if (regionFilter !== "ALL") {
        const matchesCity = p.city?.toLowerCase().trim() === regionFilter.toLowerCase().trim();
        const matchesProvince = p.province?.toLowerCase().trim() === regionFilter.toLowerCase().trim();
        if (!matchesCity && !matchesProvince) {
          return false;
        }
      }

      // 4. Document Status Filter
      if (docStatusFilter !== "ALL") {
        const hasLegal = Boolean(p.legalNumber && p.legalNumber.trim());
        const hasNpwp = Boolean(p.npwpNumber && p.npwpNumber.trim());

        if (docStatusFilter === "COMPLETE" && !(hasLegal && hasNpwp)) {
          return false;
        }
        if (docStatusFilter === "PARTIAL" && !((hasLegal || hasNpwp) && !(hasLegal && hasNpwp))) {
          return false;
        }
        if (docStatusFilter === "INCOMPLETE" && (hasLegal || hasNpwp)) {
          return false;
        }
      }

      return true;
    });
  }, [partners, searchQuery, focusFilter, regionFilter, docStatusFilter]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Header Identitas & Deskripsi Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1 w-full">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {isManagement ? "Eksplorasi Mitra CSR" : "Kurasi & Eksplorasi Mitra"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Eksplorasi dan seleksi profil organisasi mitra pelaksana program CSR berdasarkan keahlian bidang dan kelengkapan legalitas.
          </p>
        </div>

        {/* Minimal Context Summary & Refresh */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="px-3.5 py-1.5 rounded-xl bg-blue-50/80 border border-blue-200/70 text-xs font-semibold text-[#0A2558]">
            Menampilkan <span className="text-[#0E60A1] font-bold">{filteredPartners.length}</span> dari {partners.length} Mitra
          </div>
          <button
            type="button"
            onClick={onRefresh}
            title="Segarkan eksplorasi mitra"
            className="p-2 rounded-xl border border-[#DBEAFE] bg-white hover:bg-blue-50/60 text-slate-600 hover:text-[#0E60A1] transition-colors cursor-pointer shadow-2xs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Toolbar Pencarian & Filter Sekunder (White Card Bersih) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama mitra, keahlian, atau domisili..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[42px] text-xs sm:text-sm bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-4 py-2 outline-none transition-all focus:bg-white focus:border-[#0E60A1] focus:ring-2 focus:ring-[#0E60A1]/15 text-[#0A2558] placeholder:text-slate-400"
            />
          </div>

          {/* Filter Dropdowns Grid */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Filter Wilayah / Domisili */}
            <div className="min-h-[42px] flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-[#0A2558]">
              <MapPin className="w-3.5 h-3.5 text-[#0E60A1]" />
              <span className="text-[11px] font-bold text-slate-600 hidden sm:inline">Wilayah:</span>
              <select
                aria-label="Filter wilayah mitra"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="text-xs bg-transparent text-[#0A2558] font-bold outline-none cursor-pointer max-w-[140px] truncate"
              >
                <option value="ALL">Semua Wilayah</option>
                {availableRegions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Status Kelengkapan Dokumen Administratif */}
            <div className="min-h-[42px] flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-[#0A2558]">
              <FileCheck className="w-3.5 h-3.5 text-[#0E60A1]" />
              <span className="text-[11px] font-bold text-slate-600 hidden sm:inline">Dokumen:</span>
              <select
                aria-label="Filter kelengkapan dokumen"
                value={docStatusFilter}
                onChange={(e) => setDocStatusFilter(e.target.value as any)}
                className="text-xs bg-transparent text-[#0A2558] font-bold outline-none cursor-pointer max-w-[160px] truncate"
              >
                <option value="ALL">Semua Status</option>
                <option value="COMPLETE">Dokumen Lengkap</option>
                <option value="PARTIAL">Sebagian Tercatat</option>
                <option value="INCOMPLETE">Tahap Kurasi</option>
              </select>
            </div>

            {/* Reset Filters Button */}
            {isSecondaryFiltered && (
              <button
                type="button"
                onClick={handleResetSecondaryFilters}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100/70 text-rose-700 text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Indicators */}
        {isSecondaryFiltered && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
            <span className="font-semibold text-slate-700">Filter aktif:</span>
            {searchQuery.trim() && (
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0E60A1] font-medium border border-blue-200/60">
                Pencarian: &quot;{searchQuery.trim()}&quot;
              </span>
            )}
            {regionFilter !== "ALL" && (
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0E60A1] font-medium border border-blue-200/60">
                Wilayah: {regionFilter}
              </span>
            )}
            {docStatusFilter !== "ALL" && (
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0E60A1] font-medium border border-blue-200/60">
                Status: {docStatusFilter === "COMPLETE" ? "Dokumen Lengkap" : docStatusFilter === "PARTIAL" ? "Sebagian Tercatat" : "Tahap Kurasi"}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3. Filter Bidang CSR / Lingkup Bantuan dalam Balutan Card Biru Korporat (Gaya Garis / Underline Navbar) */}
      <div className="w-full px-4 sm:px-6 pt-1 rounded-2xl bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] text-white shadow-md border border-[#2B7CBD]/40 relative overflow-hidden">
        {/* Subtle decorative dot pattern */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <div className="relative z-10 border-b border-white/20">
          <div className="flex items-center gap-2 sm:gap-7 overflow-x-auto scrollbar-none -mb-px">
            <button
              type="button"
              onClick={() => onFocusFilterChange("ALL")}
              className={`inline-flex items-center gap-2 py-3.5 px-1 text-xs sm:text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer whitespace-nowrap ${focusFilter === "ALL"
                ? "border-white text-white font-bold"
                : "border-transparent text-white/75 hover:text-white hover:border-white/40"
                }`}
            >
              <Globe className="w-4 h-4" />
              <span>Semua Bidang</span>
            </button>

            {csrFocusAreaEnum.map((area) => {
              const theme = FOCUS_THEMES[area] || FOCUS_THEMES.LAINNYA;
              const Icon = theme.icon;
              const isActive = focusFilter === area;

              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => onFocusFilterChange(area)}
                  className={`inline-flex items-center gap-2 py-3.5 px-1 text-xs sm:text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer whitespace-nowrap ${isActive
                    ? "border-white text-white font-bold"
                    : "border-transparent text-white/75 hover:text-white hover:border-white/40"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Partner Grid */}
      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : filteredPartners.length === 0 ? (
        /* Empty State */
        <div className="py-16 px-6 rounded-3xl bg-[#F8FBFF] border border-dashed border-[#CBE7FD] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0E60A1] flex items-center justify-center mx-auto shadow-2xs">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-[#0A2558]">
            Mitra Tidak Ditemukan
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Tidak ada organisasi mitra yang cocok dengan filter atau kata kunci pencarian yang dipilih. Coba sesuaikan kata kunci atau bersihkan filter aktif.
          </p>
          {(isSecondaryFiltered || focusFilter !== "ALL") && (
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetAllFilters}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="text-xs font-semibold rounded-xl text-[#0A2558] border-[#DBEAFE] hover:bg-white cursor-pointer"
              >
                Reset Semua Filter
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPartners.map((partner) => {
            const theme = FOCUS_THEMES[partner.focusArea] || FOCUS_THEMES.LAINNYA;
            const pastActivitiesCount = getPastActivitiesCount(partner);
            const hasLegal = Boolean(partner.legalNumber && partner.legalNumber.trim());
            const hasNpwp = Boolean(partner.npwpNumber && partner.npwpNumber.trim());

            return (
              <div
                key={partner.id}
                className="rounded-3xl bg-white border border-[#DBEAFE] hover:border-[#93C5FD] shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 ease-out flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Themed Banner Cover */}
                  <PartnerCardCover
                    coverUrl={partner.coverUrl}
                    partnerName={partner.name}
                    theme={theme}
                    hasLegal={hasLegal}
                    hasNpwp={hasNpwp}
                  />

                  {/* Overlapping Logo Avatar & Optional Portfolio Count */}
                  <div className="px-5 -mt-7 sm:-mt-8 flex items-end justify-between relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-white border-2 border-white shadow-md overflow-hidden flex items-center justify-center shrink-0 p-0.5">
                      <PartnerLogo
                        logoUrl={partner.logoUrl}
                        name={partner.name}
                        fallbackBg={theme.lightBg}
                        fallbackText={theme.textColor}
                      />
                    </div>

                    {pastActivitiesCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#0E60A1] text-[11px] font-bold shadow-2xs">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>{pastActivitiesCount} Program Riwayat</span>
                      </span>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5 pt-3 space-y-2.5">
                    {/* Partner Name & Tagline */}
                    <div>
                      <h4 className="text-base font-bold text-[#0A2558] leading-snug group-hover:text-[#0E60A1] transition-colors line-clamp-1">
                        {partner.name}
                      </h4>

                      {partner.tagline && (
                        <p className="text-xs font-medium text-slate-500 line-clamp-1 mt-0.5">
                          {partner.tagline}
                        </p>
                      )}

                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0E60A1] shrink-0" />
                        <span className="truncate">
                          {partner.city
                            ? `${partner.city}, ${partner.province || "Indonesia"}`
                            : partner.province || "Indonesia"}
                        </span>
                      </div>
                    </div>

                    {/* Organization Description */}
                    <p className="text-xs text-slate-600 line-clamp-2 sm:line-clamp-3 leading-relaxed">
                      {partner.description ||
                        "Organisasi pelaksana program kemitraan sosial dan keberlanjutan masyarakat."}
                    </p>
                  </div>
                </div>

                {/* Bottom Actions: Lihat Profil & Undang Bermitra */}
                <div className="p-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isLoadingDetail}
                    onClick={() => onViewPartnerDetail(partner)}
                    leftIcon={<Eye className="w-3.5 h-3.5 text-[#0E60A1]" />}
                    className="flex-1 text-xs font-semibold rounded-xl text-[#0A2558] border-[#DBEAFE] hover:bg-blue-50/70 hover:text-[#0E60A1] cursor-pointer"
                  >
                    Lihat Profil
                  </Button>

                  {!isManagement && (onInvitePartner || onInvitePitch) && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleInvite(partner)}
                      leftIcon={<Send className="w-3.5 h-3.5" />}
                      className="flex-1 text-xs font-semibold rounded-xl bg-[#0E60A1] hover:bg-[#073E8A] text-white cursor-pointer shadow-xs"
                    >
                      Undang Bermitra
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
