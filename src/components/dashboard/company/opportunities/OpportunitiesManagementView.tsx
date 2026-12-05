"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  Plus,
  Eye,
  Edit,
  Trash2,
  MapPin,
  ArrowUpDown,
  Sparkles,
  Layers,
  Globe2,
  FileEdit,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { FilledKpiIcon } from "../../common/FilledKpiIcons";
import { opportunityStatusEnum } from "@/db/schema/opportunities";
import { csrFocusAreaEnum } from "@/db/schema/csr-focus-areas";
import { OpportunityItem } from "../types";
import { FOCUS_THEMES } from "../partners/PartnerCurationView";
import {
  FOCUS_AREA_CONFIG,
  STATUS_CONFIG,
  formatRupiah,
  formatDate,
} from "../helpers";
import { ALL_17_SDGS, getProgramSdgs } from "@/components/dashboard/analytics/helpers";
import { SdgGoal } from "@/components/dashboard/analytics/types";

interface OpportunitiesManagementViewProps {
  opportunities: OpportunityItem[];
  isLoading: boolean;
  onRefresh: () => void;
  onOpenCreateModal?: () => void;
  onOpenEditModal?: (opp: OpportunityItem) => void;
  onOpenDetailModal: (opp: OpportunityItem) => void;
  onDeleteOpportunity?: (oppId: string, oppTitle: string) => void;
  isManagement?: boolean;
}

function OpportunityCover({
  bannerUrl,
  title,
  focusArea,
  focusLabel,
  statusLabel,
  statusVariant,
  focusVariant,
}: {
  bannerUrl?: string | null;
  title: string;
  focusArea: string;
  focusLabel: string;
  statusLabel: string;
  statusVariant: any;
  focusVariant: any;
}) {
  const [hasError, setHasError] = useState(false);
  const theme = FOCUS_THEMES[focusArea] || FOCUS_THEMES.LAINNYA;
  const ThemeIcon = theme.icon;

  return (
    <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-100">
      {bannerUrl && !hasError ? (
        <>
          <img
            src={bannerUrl}
            alt={title}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2558]/40 via-transparent to-transparent pointer-events-none" />
        </>
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${theme.gradient} relative overflow-hidden flex items-center justify-end pr-5 select-none`}
        >
          <ThemeIcon className="w-28 h-28 text-white/15 absolute -right-3 -bottom-3 pointer-events-none group-hover:scale-110 transition-transform duration-300" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.25),transparent_70%)] pointer-events-none" />
        </div>
      )}

      {/* Floating Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <Badge
          variant={statusVariant}
          size="sm"
          hasDot
          className="bg-white/95 backdrop-blur-xs shadow-2xs font-bold"
        >
          {statusLabel}
        </Badge>
        <Badge
          variant={focusVariant}
          size="sm"
          className="bg-white/95 backdrop-blur-xs shadow-2xs font-semibold"
        >
          {focusLabel}
        </Badge>
      </div>
    </div>
  );
}

export function OpportunitiesManagementView({
  opportunities,
  isLoading,
  onRefresh,
  onOpenCreateModal,
  onOpenEditModal,
  onOpenDetailModal,
  onDeleteOpportunity,
  isManagement = false,
}: OpportunitiesManagementViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [focusFilter, setFocusFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "budget-high" | "deadline">("newest");

  // Compact metrics (Total, Terbuka, Draf)
  const oppMetrics = useMemo(() => {
    const list = Array.isArray(opportunities) ? opportunities : [];
    const totalCount = list.length;
    const openCount = list.filter((o) => o?.status === "OPEN").length;
    const draftCount = list.filter((o) => o?.status === "DRAFT").length;
    return { totalCount, openCount, draftCount };
  }, [opportunities]);

  // Filter & Sort Logic
  const filteredAndSortedOpportunities = useMemo(() => {
    const list = Array.isArray(opportunities) ? [...opportunities] : [];

    return list
      .filter((opp) => {
        if (!opp) return false;

        const q = searchQuery.toLowerCase().trim();
        const matchSearch =
          !q ||
          (opp.title && opp.title.toLowerCase().includes(q)) ||
          (opp.description && opp.description.toLowerCase().includes(q)) ||
          (opp.targetCity && opp.targetCity.toLowerCase().includes(q)) ||
          (opp.targetProvince && opp.targetProvince.toLowerCase().includes(q));

        const matchStatus = statusFilter === "ALL" || opp.status === statusFilter;
        const matchFocus = focusFilter === "ALL" || opp.focusArea === focusFilter;

        return matchSearch && matchStatus && matchFocus;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateA - dateB;
        }
        if (sortBy === "budget-high") {
          const budgetA = a.estimatedBudget ? parseFloat(a.estimatedBudget) : 0;
          const budgetB = b.estimatedBudget ? parseFloat(b.estimatedBudget) : 0;
          return budgetB - budgetA;
        }
        if (sortBy === "deadline") {
          const dateA = a.deadline ? new Date(a.deadline).getTime() : Infinity;
          const dateB = b.deadline ? new Date(b.deadline).getTime() : Infinity;
          return dateA - dateB;
        }
        // default "newest"
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }, [opportunities, searchQuery, statusFilter, focusFilter, sortBy]);

  // Calculate days remaining helper
  const getDaysRemaining = (deadlineStr: string | null | undefined) => {
    if (!deadlineStr) return null;
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Helper to extract SDGs for an opportunity
  const getOpportunitySdgs = (opp: OpportunityItem): SdgGoal[] => {
    const ids = getProgramSdgs({
      id: opp.id,
      title: opp.title,
      description: opp.description,
      focusArea: opp.focusArea,
      status: "PLANNED",
      budget: opp.estimatedBudget || "0",
    });
    return ids
      .map((id) => ALL_17_SDGS.find((s) => s.id === id))
      .filter((s): s is SdgGoal => !!s);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full">
      {/* 1. Header Ringkas & Terpadu (Selaras Halaman Lainnya) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
        <div className="space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {isManagement ? "Katalog Peluang CSR" : "Kelola Peluang CSR"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {isManagement
              ? "Tinjau daftar peluang inisiatif CSR yang dibuka oleh tim operasional perusahaan untuk kolaborasi mitra."
              : "Rencanakan dan kelola peluang kerja sama CSR berdasarkan kebutuhan masyarakat."}
          </p>
        </div>

        {!isManagement && onOpenCreateModal && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-105 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-xs shadow-[#10519B]/20 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] focus-visible:ring-offset-2"
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              <span>Buat Peluang CSR</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Informasi Status Compact (Standar Palet Biru Korporat) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {/* KPI 1: Total Peluang */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Total Peluang</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Layers} className="w-4 h-4 text-sky-200" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {oppMetrics.totalCount}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Seluruh inisiatif CSR terdaftar
            </p>
          </div>
        </div>

        {/* KPI 2: Peluang Terbuka */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Peluang Terbuka</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Globe2} className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {oppMetrics.openCount}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Aktif menerima pengajuan mitra
            </p>
          </div>
        </div>

        {/* KPI 3: Draf Internal */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Draf Internal</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={FileEdit} className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {oppMetrics.draftCount}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Rencana inisiatif yang disiapkan
            </p>
          </div>
        </div>
      </div>

      {/* 3. Toolbar Pencarian & Filter Selebar Area Konten */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#DBEAFE] shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 w-full">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama peluang, kata kunci, atau lokasi sasaran..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[40px] text-xs sm:text-sm bg-[#F8FBFF] border border-[#DBEAFE] rounded-xl pl-10 pr-4 py-2 outline-none transition-all focus:bg-white focus:border-[#1765F5] focus:ring-2 focus:ring-[#1765F5]/15 text-[#0A2558] placeholder:text-slate-400"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="min-h-[40px] flex items-center gap-1.5 bg-[#F8FBFF] border border-[#DBEAFE] rounded-xl px-3 py-1.5 focus-within:border-[#1765F5] focus-within:ring-2 focus-within:ring-[#1765F5]/15">
            <span className="text-[11px] font-semibold text-slate-600">Status:</span>
            <select
              aria-label="Filter status peluang"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-transparent text-[#0A2558] font-semibold outline-none cursor-pointer"
            >
              <option value="ALL">Semua Status</option>
              {opportunityStatusEnum.map((st) => (
                <option key={st} value={st}>
                  {STATUS_CONFIG[st]?.label || st}
                </option>
              ))}
            </select>
          </div>

          {/* Focus Area Filter */}
          <div className="min-h-[40px] flex items-center gap-1.5 bg-[#F8FBFF] border border-[#DBEAFE] rounded-xl px-3 py-1.5 focus-within:border-[#1765F5] focus-within:ring-2 focus-within:ring-[#1765F5]/15">
            <span className="text-[11px] font-semibold text-slate-600">Bidang CSR:</span>
            <select
              aria-label="Filter bidang fokus peluang"
              value={focusFilter}
              onChange={(e) => setFocusFilter(e.target.value)}
              className="text-xs bg-transparent text-[#0A2558] font-semibold outline-none cursor-pointer max-w-[140px] truncate"
            >
              <option value="ALL">Semua Bidang</option>
              {csrFocusAreaEnum.map((area) => (
                <option key={area} value={area}>
                  {FOCUS_AREA_CONFIG[area]?.label || area}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="min-h-[40px] flex items-center gap-1.5 bg-[#F8FBFF] border border-[#DBEAFE] rounded-xl px-3 py-1.5 focus-within:border-[#1765F5] focus-within:ring-2 focus-within:ring-[#1765F5]/15">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#1765F5]" />
            <select
              aria-label="Urutkan peluang"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-transparent text-[#0A2558] font-semibold outline-none cursor-pointer"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="budget-high">Anggaran Tertinggi</option>
              <option value="deadline">Batas Waktu Terdekat</option>
            </select>
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={onRefresh}
            title="Muat ulang data"
            aria-label="Muat ulang data peluang"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] hover:bg-[#EDF6FF] text-slate-600 hover:text-[#1765F5] transition-colors cursor-pointer shadow-2xs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. Grid Card Peluang CSR */}
      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : filteredAndSortedOpportunities.length === 0 ? (
        <div className="py-12 px-6 rounded-3xl bg-white border border-[#DBEAFE] shadow-xs text-center space-y-4">
          <div className="mx-auto w-[148px] h-[120px] flex items-center justify-center">
            <Image
              src="/images/opportunities/opportunities-empty-state.png"
              alt="Belum ada peluang CSR"
              width={148}
              height={120}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="text-base font-bold text-[#0A2558]">
              {searchQuery || statusFilter !== "ALL" || focusFilter !== "ALL"
                ? "Tidak Ada Peluang yang Sesuai Filter"
                : "Belum Ada Peluang CSR Dibuat"}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {searchQuery || statusFilter !== "ALL" || focusFilter !== "ALL"
                ? "Coba sesuaikan kata kunci pencarian atau ubah filter untuk menampilkan peluang."
                : isManagement
                  ? "Belum ada peluang inisiatif kerja sama CSR yang dibuka oleh tim operasional perusahaan Anda."
                  : "Rencanakan peluang kerja sama CSR baru perusahaan Anda agar calon mitra dapat mengajukan inisiatif solutif."}
            </p>
          </div>
          {!isManagement && onOpenCreateModal && !(searchQuery || statusFilter !== "ALL" || focusFilter !== "ALL") && (
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenCreateModal}
              leftIcon={<Plus className="w-4 h-4" />}
              className="rounded-full h-10 px-4.5 text-xs sm:text-sm font-semibold cursor-pointer mt-2"
            >
              Buat Peluang CSR
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
          {filteredAndSortedOpportunities.map((opp) => {
            const focus = FOCUS_AREA_CONFIG[opp.focusArea] || {
              label: opp.focusArea,
              variant: "slate" as const,
            };
            const statusCfg =
              opp.status === "OPEN"
                ? { label: "Buka Proposal", variant: "blue" as const }
                : STATUS_CONFIG[opp.status] || {
                  label: opp.status,
                  variant: "navy" as const,
                };

            const daysLeft = getDaysRemaining(opp.deadline);
            const sdgs = getOpportunitySdgs(opp);

            return (
              <div
                key={opp.id}
                className="rounded-3xl bg-white border border-[#DBEAFE] hover:border-[#93C5FD] shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 ease-out flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Cover Header */}
                  <OpportunityCover
                    bannerUrl={opp.bannerUrl}
                    title={opp.title}
                    focusArea={opp.focusArea}
                    focusLabel={focus.label}
                    statusLabel={statusCfg.label}
                    statusVariant={statusCfg.variant}
                    focusVariant={focus.variant}
                  />

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    {/* Judul Peluang */}
                    <div>
                      <h3 className="text-base font-bold text-[#0A2558] line-clamp-2 leading-snug">
                        {opp.title}
                      </h3>
                    </div>

                    {/* Wilayah Sasaran (Di Atas SDG) */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#0E60A1] shrink-0" />
                        <span
                          className="font-medium truncate"
                          title={[opp.targetCity, opp.targetProvince].filter(Boolean).join(", ") || "Wilayah belum ditentukan"}
                        >
                          {[opp.targetCity, opp.targetProvince].filter(Boolean).join(", ") || "Wilayah belum ditentukan"}
                        </span>
                      </div>
                      {opp.stats?.proposalsCount !== undefined && opp.stats.proposalsCount > 0 && (
                        <span className="text-[10px] font-bold text-[#0E60A1] bg-[#EDF6FF] border border-[#CBE7FD] px-2 py-0.5 rounded-full shrink-0">
                          {opp.stats.proposalsCount} Proposal
                        </span>
                      )}
                    </div>

                    {/* SDGs Chips (Sejajar 1 Baris, Hanya Nomor/Kode SDG) */}
                    {sdgs.length > 0 && (
                      <div className="flex items-center gap-1.5 overflow-hidden flex-nowrap pt-0.5">
                        {sdgs.slice(0, 4).map((sdg) => (
                          <span
                            key={sdg.id}
                            className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md text-white shrink-0 shadow-2xs"
                            style={{
                              backgroundColor: sdg.color,
                            }}
                            title={`${sdg.code}: ${sdg.name}`}
                          >
                            {sdg.code}
                          </span>
                        ))}
                        {sdgs.length > 4 && (
                          <span
                            className="text-[10px] font-semibold text-slate-600 bg-[#EDF6FF] px-1.5 py-0.5 rounded shrink-0"
                            title={sdgs.slice(4).map((s) => `${s.code}: ${s.name}`).join(", ")}
                          >
                            +{sdgs.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Metadata Strip Bersih (2 Kolom Sejajar: Estimasi Anggaran & Batas Pengajuan) */}
                    <div className="pt-2.5 border-t border-[#EDF6FF] text-xs">
                      <div className="grid grid-cols-2 gap-2 items-end">
                        <div className="min-w-0">
                          <span className="text-[11px] text-slate-600 block font-medium">Estimasi Anggaran</span>
                          <span className="text-sm font-extrabold text-[#0E60A1] block truncate mt-0.5 tabular-nums">
                            {opp.estimatedBudget && parseFloat(opp.estimatedBudget) > 0
                              ? formatRupiah(opp.estimatedBudget)
                              : "Fleksibel"}
                          </span>
                        </div>

                        <div className="text-right min-w-0">
                          <span className="text-[11px] text-slate-600 block font-medium">Batas Pengajuan</span>
                          <div className="flex items-center justify-end gap-1.5 mt-0.5">
                            <span className="font-semibold text-[#0A2558] truncate">
                              {opp.deadline ? formatDate(opp.deadline) : "Terbuka"}
                            </span>
                            {daysLeft !== null && daysLeft >= 0 && daysLeft <= 14 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                                Sisa {daysLeft} hr
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Row */}
                <div className="p-5 pt-3 border-t border-[#EDF6FF] flex items-center justify-between gap-2">
                  {isManagement ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenDetailModal(opp)}
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                      className="w-full text-xs font-bold rounded-full cursor-pointer"
                    >
                      Lihat Rincian Peluang
                    </Button>
                  ) : !isManagement && opp.status === "DRAFT" && onOpenEditModal ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onOpenEditModal(opp)}
                      leftIcon={<Edit className="w-3.5 h-3.5" />}
                      className="flex-1 text-xs font-bold rounded-full cursor-pointer"
                    >
                      Lanjutkan Draf
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenDetailModal(opp)}
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                      className="flex-1 text-xs font-bold rounded-full cursor-pointer"
                    >
                      Lihat Detail Peluang
                    </Button>
                  )}

                  {!isManagement && (
                    <div className="flex items-center gap-1">
                      {opp.status === "DRAFT" ? (
                        <button
                          type="button"
                          onClick={() => onOpenDetailModal(opp)}
                          title="Lihat Pratinjau Draf"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0E60A1] hover:bg-[#EDF6FF] transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      ) : onOpenEditModal ? (
                        <button
                          type="button"
                          onClick={() => onOpenEditModal(opp)}
                          title="Edit Peluang"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0E60A1] hover:bg-[#EDF6FF] transition-colors cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      ) : null}

                      {onDeleteOpportunity && (
                        <button
                          type="button"
                          onClick={() => onDeleteOpportunity(opp.id, opp.title)}
                          title="Hapus Peluang"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
