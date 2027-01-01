"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Activity,
  Calendar,
  Users,
  Building2,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Clock,
  Check,
  Percent,
  FileText,
  Wallet,
  TrendingUp,
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp,
  Sprout,
  GraduationCap,
  HeartPulse,
  ShieldAlert,
  Layers,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilledKpiIcon } from "../../common/FilledKpiIcons";
import { Badge } from "@/components/ui/badge";
import { CompanyProgramItem } from "../types";
import {
  PROGRAM_STATUS_CONFIG,
  FOCUS_AREA_CONFIG,
  formatRupiah,
  formatCompactRupiah,
  formatDate,
  formatCurrencyInput,
  parseCurrencyInput,
} from "../helpers";
import { parseBeneficiariesCount } from "../../analytics/helpers";
import { CsrFocusArea } from "@/db/schema/csr-focus-areas";
import { ProgramStatus } from "@/db/schema/programs";
import { ActivityTimeline } from "../../activities/ActivityTimeline";
import { BeneficiaryReviewsTab } from "../../reviews/BeneficiaryReviewsTab";
import { ProgramFinancesTab } from "../../finances/ProgramFinancesTab";
import { ReportDisputeModal } from "../../disputes/ReportDisputeModal";
import { EsgSustainabilityReportTab } from "./EsgSustainabilityReportTab";

function getProgramCategoryVisual(focusArea: string | undefined | null) {
  switch (focusArea) {
    case "LINGKUNGAN":
      return {
        label: "Lingkungan & Alam",
        icon: Sprout,
        thumbnailBg: "bg-emerald-50/70 border border-emerald-100",
        iconColor: "text-emerald-700",
        badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
      };
    case "PENDIDIKAN":
      return {
        label: "Pendidikan",
        icon: GraduationCap,
        thumbnailBg: "bg-indigo-50/70 border border-indigo-100",
        iconColor: "text-indigo-700",
        badgeClass: "bg-indigo-50 text-indigo-700 border border-indigo-200/70",
      };
    case "KESEHATAN":
      return {
        label: "Kesehatan",
        icon: HeartPulse,
        thumbnailBg: "bg-rose-50/70 border border-rose-100",
        iconColor: "text-rose-700",
        badgeClass: "bg-rose-50 text-rose-700 border border-rose-200/70",
      };
    case "PEMBERDAYAAN_EKONOMI":
      return {
        label: "Pemberdayaan Ekonomi",
        icon: TrendingUp,
        thumbnailBg: "bg-amber-50/70 border border-amber-100",
        iconColor: "text-amber-700",
        badgeClass: "bg-amber-50 text-amber-700 border border-amber-200/70",
      };
    case "INFRASTRUKTUR_SOSIAL":
      return {
        label: "Infrastruktur Sosial",
        icon: Building2,
        thumbnailBg: "bg-sky-50/70 border border-sky-100",
        iconColor: "text-sky-700",
        badgeClass: "bg-sky-50 text-sky-700 border border-sky-200/70",
      };
    case "TANGGAP_BENCANA":
      return {
        label: "Tanggap Bencana",
        icon: ShieldAlert,
        thumbnailBg: "bg-orange-50/70 border border-orange-100",
        iconColor: "text-orange-700",
        badgeClass: "bg-orange-50 text-orange-700 border border-orange-200/70",
      };
    default:
      return {
        label: "Inisiatif Umum",
        icon: Layers,
        thumbnailBg: "bg-slate-50 border border-slate-200/80",
        iconColor: "text-slate-700",
        badgeClass: "bg-slate-50 text-slate-700 border border-slate-200/70",
      };
  }
}

interface ProgramMonitoringDetailViewProps {
  program: CompanyProgramItem;
  onBack: () => void;
  onProgramUpdated?: () => void;
  onOpenChat?: (collabId?: string | null) => void;
  isManagement?: boolean;
  initialTab?: "activities" | "finances" | "reviews" | "esg-report" | "settings";
}

export function ProgramMonitoringDetailView({
  program: initialProgram,
  onBack,
  onProgramUpdated,
  onOpenChat,
  isManagement = false,
  initialTab,
}: ProgramMonitoringDetailViewProps) {
  const [currentProgram, setCurrentProgram] = useState<CompanyProgramItem>(initialProgram);
  const [activeTab, setActiveTab] = useState<
    "activities" | "finances" | "reviews" | "esg-report" | "settings"
  >(initialTab || "activities");
  const [partnerLogoError, setPartnerLogoError] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isReportDisputeModalOpen, setIsReportDisputeModalOpen] = useState(false);

  // Status & Progress update form state
  const [status, setStatus] = useState<ProgramStatus>(initialProgram.status);
  const [spentBudget, setSpentBudget] = useState(
    initialProgram.spentBudget ? String(parseFloat(initialProgram.spentBudget)) : "0"
  );
  const [actualBeneficiariesCount, setActualBeneficiariesCount] = useState(
    initialProgram.actualBeneficiariesCount !== null && initialProgram.actualBeneficiariesCount !== undefined
      ? String(initialProgram.actualBeneficiariesCount)
      : ""
  );
  const [actualBeneficiaries, setActualBeneficiaries] = useState(initialProgram.actualBeneficiaries || "");
  const [description, setDescription] = useState(initialProgram.description || "");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync if prop changes
  useEffect(() => {
    setCurrentProgram(initialProgram);
    setStatus(initialProgram.status);
    setSpentBudget(initialProgram.spentBudget ? String(parseFloat(initialProgram.spentBudget)) : "0");
    setActualBeneficiariesCount(
      initialProgram.actualBeneficiariesCount !== null && initialProgram.actualBeneficiariesCount !== undefined
        ? String(initialProgram.actualBeneficiariesCount)
        : ""
    );
    setActualBeneficiaries(initialProgram.actualBeneficiaries || "");
    setDescription(initialProgram.description || "");
    setPartnerLogoError(false);
    setIsDescriptionExpanded(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [initialProgram]);

  const syncVerifiedSpentBudget = async () => {
    if (!initialProgram.id) return;
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch(`/api/programs/${initialProgram.id}/finances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const verified = json?.data?.summary?.totalExpensesVerified;
        if (typeof verified === "number") {
          setSpentBudget(String(verified));
        }
      }
    } catch {
      // Ignore network errors
    }
  };

  useEffect(() => {
    syncVerifiedSpentBudget();
  }, [initialProgram.id]);

  const program = currentProgram;

  const statusConfig = PROGRAM_STATUS_CONFIG[program.status] || {
    label: program.status,
    variant: "slate" as const,
  };

  const categoryConfig = getProgramCategoryVisual(program.focusArea);
  const CategoryIcon = categoryConfig.icon;

  const focusConfig = program.focusArea
    ? FOCUS_AREA_CONFIG[program.focusArea as CsrFocusArea]
    : null;

  const totalBudgetNum = parseFloat(program.budget || "0") || 1;
  const currentSpentNum = parseCurrencyInput(spentBudget);
  const progressPercent = Math.min(100, Math.round((currentSpentNum / totalBudgetNum) * 100));

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isManagement) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir. Silakan login kembali.");

      const res = await fetch(`/api/programs/${program.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          spentBudget: parseCurrencyInput(spentBudget),
          actualBeneficiariesCount:
            actualBeneficiariesCount.trim() !== "" ? Number(actualBeneficiariesCount) : null,
          actualBeneficiaries: actualBeneficiaries.trim() || null,
          description: description.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memperbarui status program");
      }

      setSuccessMsg("Pembaruan status dan progres program berhasil disimpan!");

      // Update local state
      setCurrentProgram((prev) => ({
        ...prev,
        status,
        spentBudget: String(spentBudget),
        actualBeneficiariesCount:
          actualBeneficiariesCount.trim() !== "" ? Number(actualBeneficiariesCount) : null,
        actualBeneficiaries: actualBeneficiaries.trim() || null,
        description: description.trim() || null,
        updatedAt: new Date().toISOString(),
      }));

      if (onProgramUpdated) {
        onProgramUpdated();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan pembaruan");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ============================================================ */}
      {/* 1. TOP NAVIGATION ROW (Kembali & Status Pelaksanaan)         */}
      {/* ============================================================ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#D9E8F9]">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            className="text-xs font-bold text-[#0A2558] hover:text-[#10519B] border-[#D9E8F9] hover:border-blue-300 hover:bg-blue-50/60 rounded-xl transition-all cursor-pointer shadow-2xs"
          >
            Kembali ke Daftar Program
          </Button>
        </div>

        <div className="flex items-center gap-2.5">
          {!isManagement && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReportDisputeModalOpen(true)}
              leftIcon={<ShieldAlert className="w-3.5 h-3.5 text-rose-600" />}
              className="text-xs font-bold text-rose-700 border-rose-200 hover:bg-rose-50 hover:border-rose-300 rounded-xl cursor-pointer shadow-2xs"
            >
              Laporkan Masalah
            </Button>
          )}
          <Badge variant={statusConfig.variant} size="md" hasDot className="shadow-2xs">
            {statusConfig.label}
          </Badge>
        </div>
      </div>

      <ReportDisputeModal
        isOpen={isReportDisputeModalOpen}
        onClose={() => setIsReportDisputeModalOpen(false)}
        programId={program.id}
        programTitle={program.title}
        role="COMPANY"
        counterpartyName={program.partnerName}
        onSuccess={() => {
          onProgramUpdated?.();
        }}
      />

      {/* ============================================================ */}
      {/* 2. PROGRAM IDENTITY BANNER (Sesuai Referensi Visual)        */}
      {/* ============================================================ */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#D9E8F9] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-start justify-between gap-5">
          {/* Sisi Kiri: Foto/Logo Mitra & Info Program */}
          <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
            {/* Foto/Logo Profil Mitra Pelaksana */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#F8FAFD] to-[#EFF6FF] border border-[#D9E8F9] flex items-center justify-center shrink-0 shadow-2xs overflow-hidden transition-transform hover:scale-105">
              {program.partnerLogo && !partnerLogoError ? (
                <img
                  src={program.partnerLogo}
                  alt={program.partnerName || "Mitra Pelaksana"}
                  onError={() => setPartnerLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center select-none">
                  <Building2 className="w-8 h-8 sm:w-9 sm:h-9 text-[#10519B]/70 mb-0.5" />
                  <span className="text-[11px] font-black text-[#0A2558] tracking-wider uppercase truncate max-w-full px-1">
                    {(program.partnerName || "MP").substring(0, 3)}
                  </span>
                </div>
              )}
            </div>

            {/* Info Block */}
            <div className="space-y-2.5 flex-1 min-w-0">
              {/* Badges & Meta Pill Row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#0A2558] flex items-center gap-1.5 font-medium bg-[#F0F5FC] border border-[#D9E8F9] px-2.5 py-1 rounded-lg">
                  <CategoryIcon className="w-3.5 h-3.5 text-[#10519B]" />
                  <span>{categoryConfig.label}</span>
                </span>

                <span className="text-xs text-[#0A2558] flex items-center gap-1.5 font-medium bg-[#F0F5FC] border border-[#D9E8F9] px-2.5 py-1 rounded-lg">
                  <MapPin className="w-3.5 h-3.5 text-[#10519B]" />
                  <span>
                    {program.targetCity
                      ? `${program.targetCity}${program.targetProvince ? `, ${program.targetProvince}` : ""}`
                      : "Wilayah Sasaran"}
                  </span>
                </span>

                <span className="text-xs text-[#0A2558] flex items-center gap-1.5 font-medium bg-[#F0F5FC] border border-[#D9E8F9] px-2.5 py-1 rounded-lg">
                  <Calendar className="w-3.5 h-3.5 text-[#10519B]" />
                  <span>
                    {program.startDate && program.endDate
                      ? `${formatDate(program.startDate)} s/d ${formatDate(program.endDate)}`
                      : program.startDate
                        ? `Mulai ${formatDate(program.startDate)}`
                        : "Jadwal Belum Ditentukan"}
                  </span>
                </span>
              </div>

              {/* Main Heading: Nama Program */}
              <h1
                className="text-lg sm:text-xl md:text-2xl font-bold text-[#0A2558] tracking-tight leading-snug max-w-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {program.title}
              </h1>

              {/* Meta: Mitra & MoU Status */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
                <div className="flex items-center gap-1.5 font-bold text-[#0A2558]">
                  <Landmark className="w-3.5 h-3.5 text-[#10519B]" />
                  <span>{program.partnerName || "Mitra Pelaksana"}</span>
                </div>

                <span className="text-slate-300">•</span>

                <span
                  className={`inline-flex items-center gap-1.5 font-semibold px-2.5 py-0.5 rounded-full text-xs ${program.collaborationMouUrl
                    ? "text-emerald-700 bg-emerald-50 border border-emerald-200/80"
                    : "text-amber-700 bg-amber-50 border border-amber-200/80"
                    }`}
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>{program.collaborationMouUrl ? "MoU Telah Disepakati" : "MoU Dalam Pengesahan"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Sisi Kanan: Berkas MoU jika tersedia */}
          {program.collaborationMouUrl && (
            <div className="flex flex-row md:flex-col items-center sm:items-stretch gap-2.5 shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[#D9E8F9]">
              <a
                href={program.collaborationMouUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A2558] hover:text-[#10519B] hover:bg-blue-50/60 px-3 py-1.5 rounded-xl border border-[#D9E8F9] transition-colors"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-[#10519B]" />
                <span>Berkas MoU</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          )}
        </div>

        {/* Ringkasan Deskripsi Program (Maksimal 2-3 baris dengan Opsi Lihat Selengkapnya) */}
        {program.description && (
          <div className="pt-3.5 border-t border-[#D9E8F9] text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2">
            <p className={isDescriptionExpanded ? "whitespace-pre-line" : "line-clamp-2"}>
              {program.description}
            </p>

            {program.opportunityTitle && isDescriptionExpanded && (
              <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
                <span className="text-slate-400 font-medium">Inisiatif Asal Proposal:</span>
                <strong className="text-slate-700">{program.opportunityTitle}</strong>
              </div>
            )}

            {program.description.length > 120 && (
              <button
                type="button"
                onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                className="text-xs font-bold text-[#10519B] hover:text-[#0A2558] hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                {isDescriptionExpanded ? (
                  <>
                    <span>Ciutkan Deskripsi</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Lihat Metodologi &amp; Deskripsi Lengkap</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 3. EMPAT KPI MONITORING HORIZONTAL (Ukuran Sama, 1 Baris)     */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Progres Aktivitas Proposal */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 group">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-50/95">
              Progres Aktivitas Proposal
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-white/25 transition-all">
              <FilledKpiIcon icon={Activity} className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {program.activityProgressPercent ?? 0}%
            </div>
            <div className="pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-blue-100/90">
                <span>Tahapan Selesai</span>
                <span className="font-bold text-white tabular-nums">
                  {program.completedActivitiesCount ?? 0} / {program.totalActivitiesCount ?? 0}
                </span>
              </div>
              <div className="w-full bg-black/15 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-sky-200 via-white to-sky-100 h-full rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${Math.min(program.activityProgressPercent ?? 0, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* KPI 2: Realisasi Dana */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 group">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-50/95">
              Realisasi Dana
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-white/25 transition-all">
              <FilledKpiIcon icon={Wallet} className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <span
                className="text-2xl sm:text-[26px] font-black text-white tabular-nums tracking-tight truncate leading-none drop-shadow-2xs"
                title={formatRupiah(currentSpentNum)}
              >
                {formatCompactRupiah(currentSpentNum)}
              </span>
              <span className="text-xs font-bold text-white bg-white/20 border border-white/30 px-2 py-0.5 rounded-full tabular-nums shrink-0 backdrop-blur-xs">
                {progressPercent}%
              </span>
            </div>
            <div className="pt-2 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-blue-100/90">
                <span className="truncate">Pagu: {formatRupiah(program.budget)}</span>
              </div>
              <div className="w-full bg-black/15 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-sky-200 via-white to-sky-100 h-full rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Laporan Menunggu Verifikasi */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 group">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-50/95">
              Laporan Menunggu Verifikasi
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-white/25 transition-all">
              <FilledKpiIcon icon={FileText} className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {program.pendingVerificationCount ?? 0}
            </div>
            <div className="pt-2">
              <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-blue-100/90">Status:</span>
                <span className="font-bold inline-flex items-center gap-1.5 text-white">
                  {(program.pendingVerificationCount ?? 0) > 0 ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-300 shrink-0 animate-pulse ring-2 ring-white/30" />
                      {(program.pendingVerificationCount ?? 0)} Perlu Pemeriksaan
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5 text-sky-200" />
                      Semua Tertib
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* KPI 4: Penerima Manfaat Aktual */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 group">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-50/95">
              Penerima Manfaat Aktual
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-white/25 transition-all">
              <FilledKpiIcon icon={Users} className="w-4 h-4 text-sky-200" />
            </div>
          </div>
          <div className="space-y-1">
            {(() => {
              const actualTotal = parseBeneficiariesCount(
                program.actualBeneficiaries,
                program.actualBeneficiariesCount
              );
              const targetTotal = parseBeneficiariesCount(
                program.targetBeneficiaries,
                program.targetBeneficiariesCount
              );
              const targetLabel =
                targetTotal > 0
                  ? `${targetTotal.toLocaleString("id-ID")} penerima${program.targetBeneficiaries ? ` (${program.targetBeneficiaries})` : ""}`
                  : program.targetBeneficiaries || "-";
              return (
                <>
                  {actualTotal > 0 || program.actualBeneficiaries ? (
                    <div
                      className="flex items-baseline gap-2"
                      title={program.actualBeneficiaries || `${actualTotal} penerima`}
                    >
                      <span className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
                        {actualTotal > 0
                          ? actualTotal.toLocaleString("id-ID")
                          : program.actualBeneficiaries}
                      </span>
                      {actualTotal > 0 && (
                        <span className="text-xs font-medium text-blue-100/90 truncate">
                          penerima
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-[28px] font-black text-white/70 tracking-tight leading-none">
                        0
                      </span>
                      <span className="text-xs font-medium text-white/90 bg-white/15 border border-white/20 px-2 py-0.5 rounded-md">
                        Belum dilaporkan
                      </span>
                    </div>
                  )}
                  <div className="pt-2">
                    <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-xs gap-1.5 text-blue-100/90">
                      <span className="shrink-0">Target:</span>
                      <span
                        className="font-bold text-white truncate text-right"
                        title={targetLabel}
                      >
                        {targetLabel}
                      </span>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 4. FULL-WIDTH TABS NAVIGATION                                */}
      {/* ============================================================ */}
      <div className="bg-white rounded-2xl border border-[#D9E8F9] shadow-xs overflow-hidden">
        {/* Navigation Bar */}
        <div className="border-b border-[#D9E8F9] flex items-center bg-[#F8FAFD] overflow-x-auto scrollbar-none w-full">
          <button
            type="button"
            onClick={() => setActiveTab("activities")}
            className={`flex-1 min-w-[150px] py-4 px-3 text-xs font-bold border-b-2 -mb-px transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center ${activeTab === "activities"
              ? "border-[#10519B] text-[#10519B] font-extrabold bg-blue-50/20"
              : "border-transparent text-slate-500 hover:text-[#10519B] hover:border-slate-300"
              }`}
          >
            Log &amp; Timeline Bukti Lapangan
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("finances")}
            className={`flex-1 min-w-[150px] py-4 px-3 text-xs font-bold border-b-2 -mb-px transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center ${activeTab === "finances"
              ? "border-[#10519B] text-[#10519B] font-extrabold bg-blue-50/20"
              : "border-transparent text-slate-500 hover:text-[#10519B] hover:border-slate-300"
              }`}
          >
            Realisasi Dana &amp; Audit Keuangan
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`flex-1 min-w-[150px] py-4 px-3 text-xs font-bold border-b-2 -mb-px transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center ${activeTab === "reviews"
              ? "border-[#10519B] text-[#10519B] font-extrabold bg-blue-50/20"
              : "border-transparent text-slate-500 hover:text-[#10519B] hover:border-slate-300"
              }`}
          >
            Suara &amp; Ulasan Penerima Manfaat
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("esg-report")}
            className={`flex-1 min-w-[150px] py-4 px-3 text-xs font-bold border-b-2 -mb-px transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center ${activeTab === "esg-report"
              ? "border-[#10519B] text-[#10519B] font-extrabold bg-blue-50/20"
              : "border-transparent text-slate-500 hover:text-[#10519B] hover:border-slate-300"
              }`}
          >
            Laporan Keberlanjutan &amp; ESG (AI)
          </button>

          {!isManagement && (
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`flex-1 min-w-[150px] py-4 px-3 text-xs font-bold border-b-2 -mb-px transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center ${activeTab === "settings"
                ? "border-[#10519B] text-[#10519B] font-extrabold bg-blue-50/20"
                : "border-transparent text-slate-500 hover:text-[#10519B] hover:border-slate-300"
                }`}
            >
              Parameter &amp; Evaluasi Status
            </button>
          )}
        </div>

        {/* Tab Body */}
        <div className="p-5 sm:p-7">
          {activeTab === "activities" && (
            <ActivityTimeline
              programId={program.id}
              programTitle={program.title}
              role="COMPANY"
              isManagement={isManagement}
              collaborationId={program.collaborationId}
              onOpenChat={onOpenChat}
              onNavigateToFinances={() => setActiveTab("finances")}
              onActivityChanged={onProgramUpdated}
            />
          )}

          {activeTab === "finances" && (
            <ProgramFinancesTab
              programId={program.id}
              programTitle={program.title}
              agreedBudget={program.budget || "0"}
              role="COMPANY"
              isManagement={isManagement}
              onFinancesUpdated={() => {
                syncVerifiedSpentBudget();
                if (onProgramUpdated) onProgramUpdated();
              }}
            />
          )}

          {activeTab === "reviews" && (
            <BeneficiaryReviewsTab
              programId={program.id}
              programTitle={program.title}
            />
          )}

          {activeTab === "esg-report" && (
            <EsgSustainabilityReportTab
              program={program}
              onProgramUpdated={onProgramUpdated}
              isManagement={isManagement}
            />
          )}

          {activeTab === "settings" && !isManagement && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#0A2558]">
                  Evaluasi &amp; Pembaruan Status Pelaksanaan Program
                </h3>
                <p className="text-xs text-slate-500">
                  Perbarui status siklus program, input capaian riil penerima manfaat, dan simpan catatan evaluasi berkala untuk pengawasan manajemen.
                </p>
              </div>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleUpdateStatus} className="space-y-6">
                {/* Status Selection Cards */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold text-[#0A2558] block">
                    Tahapan Siklus Pelaksanaan Program
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {(["PLANNED", "IN_PROGRESS", "COMPLETED", "ON_HOLD", "CANCELLED"] as ProgramStatus[]).map((st) => {
                      const cfg = PROGRAM_STATUS_CONFIG[st];
                      const isSelected = status === st;
                      return (
                        <button
                          type="button"
                          key={st}
                          onClick={() => setStatus(st)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${isSelected
                            ? "border-[#10519B] bg-blue-50/60 text-[#10519B] shadow-xs ring-1 ring-[#10519B]"
                            : "border-[#D9E8F9] bg-white text-slate-700 hover:border-blue-300"
                            }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold">{cfg.label}</span>
                            {isSelected && <Check className="w-4 h-4 text-[#10519B]" />}
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {st === "PLANNED" && "Persiapan awal program"}
                            {st === "IN_PROGRESS" && "Aktif berjalan di lapangan"}
                            {st === "COMPLETED" && "Selesai & laporan tuntas"}
                            {st === "ON_HOLD" && "Ditunda sementara"}
                            {st === "CANCELLED" && "Dibatalkan pelaksanaan"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Two Column Metric Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A2558] block">
                      Realisasi Serapan Anggaran Lapangan (Rp)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={formatCurrencyInput(spentBudget)}
                        onChange={(e) => {
                          const clean = e.target.value.replace(/[^\d]/g, "");
                          setSpentBudget(clean);
                        }}
                        placeholder="0"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9E8F9] text-xs font-bold text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/10 focus:border-[#10519B] transition-all"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Pagu kesepakatan MoU: <strong>{formatRupiah(program.budget)}</strong>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0A2558] block">
                      Total Realisasi Penerima Manfaat
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={actualBeneficiariesCount}
                      onChange={(e) =>
                        setActualBeneficiariesCount(e.target.value.replace(/[^\d]/g, ""))
                      }
                      placeholder="Contoh: 130"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F9] text-xs font-bold text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/10 focus:border-[#10519B] transition-all"
                    />
                    <span className="text-[11px] text-slate-500 block">
                      Target kesepakatan:{" "}
                      <strong>
                        {parseBeneficiariesCount(
                          program.targetBeneficiaries,
                          program.targetBeneficiariesCount
                        ) > 0
                          ? `${parseBeneficiariesCount(
                              program.targetBeneficiaries,
                              program.targetBeneficiariesCount
                            ).toLocaleString("id-ID")} penerima`
                          : "-"}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Rincian Penerima Manfaat Riil */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A2558] block">
                    Rincian Penerima Manfaat Riil
                  </label>
                  <input
                    type="text"
                    maxLength={255}
                    value={actualBeneficiaries}
                    onChange={(e) => setActualBeneficiaries(e.target.value)}
                    placeholder="Contoh: 100 pelajar, 30 masyarakat pesisir"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F9] text-xs text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/10 focus:border-[#10519B] transition-all"
                  />
                  {program.targetBeneficiaries && (
                    <span className="text-[11px] text-slate-500 block">
                      Rincian target: <strong>{program.targetBeneficiaries}</strong>
                    </span>
                  )}
                </div>

                {/* Description & Evaluation Notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#0A2558] block">
                    Catatan Evaluasi &amp; Perkembangan Monitoring Lapangan
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    placeholder="Tuliskan catatan perkembangan kegiatan lapangan, kepatuhan jadwal, tantangan yang dihadapi, atau rekomendasi perbaikan..."
                    className="w-full p-4 rounded-2xl border border-[#D9E8F9] text-xs text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/10 focus:border-[#10519B] leading-relaxed resize-none transition-all"
                  />
                </div>

                {/* Submit Row */}
                <div className="pt-4 border-t border-[#D9E8F9] flex items-center justify-between">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#10519B]" />
                    Pembaruan ini akan otomatis tersinkronisasi pada laporan ESG eksekutif.
                  </span>
                  {!isManagement && (
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSubmitting}
                      leftIcon={isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      className="text-xs py-2.5 px-5 cursor-pointer font-semibold"
                    >
                      {isSubmitting ? "Menyimpan Pembaruan..." : "Simpan Pembaruan Program"}
                    </Button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
