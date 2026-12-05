"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Activity,
  Calendar,
  Users,
  Building2,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ModalPortal } from "@/components/ui/modal";
import { PartnerProgramItem } from "./types";
import {
  PROGRAM_STATUS_CONFIG,
  FOCUS_AREA_CONFIG,
  formatRupiah,
  formatDate,
  formatCurrencyInput,
  parseCurrencyInput,
} from "./helpers";
import { CsrFocusArea } from "@/db/schema/csr-focus-areas";
import { ProgramStatus } from "@/db/schema/programs";
import { ActivityTimeline } from "../activities/ActivityTimeline";
import { BeneficiaryReviewsTab } from "../reviews/BeneficiaryReviewsTab";
import { ProgramFinancesTab } from "../finances/ProgramFinancesTab";

interface PartnerProgramDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  program: PartnerProgramItem | null;
  onSuccess: () => void;
}

export function PartnerProgramDetailModal({
  isOpen,
  onClose,
  program,
  onSuccess,
}: PartnerProgramDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"activities" | "finances" | "overview" | "reviews">("activities");
  const [status, setStatus] = useState<ProgramStatus>("PLANNED");
  const [spentBudget, setSpentBudget] = useState("");
  const [actualBeneficiariesCount, setActualBeneficiariesCount] = useState("");
  const [actualBeneficiaries, setActualBeneficiaries] = useState("");
  const [description, setDescription] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (program) {
      setActiveTab("activities");
      setStatus(program.status);
      setSpentBudget(program.spentBudget ? String(parseFloat(program.spentBudget)) : "0");
      setActualBeneficiariesCount(
        program.actualBeneficiariesCount !== null && program.actualBeneficiariesCount !== undefined
          ? String(program.actualBeneficiariesCount)
          : ""
      );
      setActualBeneficiaries(program.actualBeneficiaries || "");
      setDescription(program.description || "");
      setErrorMsg(null);
    }
  }, [program]);

  useEffect(() => {
    const handleNavigateTabEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ tab?: string }>;
      if (customEvent.detail?.tab === "finances") {
        setActiveTab("finances");
      }
    };
    window.addEventListener("sipena:navigate-program-tab", handleNavigateTabEvent);
    return () => window.removeEventListener("sipena:navigate-program-tab", handleNavigateTabEvent);
  }, []);

  if (!isOpen || !program) return null;

  const statusConfig =
    PROGRAM_STATUS_CONFIG[program.status] || {
      label: program.status,
      variant: "slate" as const,
    };

  const focusConfig = program.focusArea
    ? FOCUS_AREA_CONFIG[program.focusArea as CsrFocusArea]
    : null;

  const totalBudgetNum = parseFloat(program.budget || "0") || 1;
  const currentSpentNum = parseCurrencyInput(spentBudget);
  const progressPercent = Math.min(100, Math.round((currentSpentNum / totalBudgetNum) * 100));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir");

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
        throw new Error(json.message || "Gagal memperbarui laporan program");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan laporan");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center font-bold text-teal-700 text-base overflow-hidden shrink-0">
              {program.companyLogo ? (
                <img
                  src={program.companyLogo}
                  alt={program.companyName || "Sponsor"}
                  className="w-full h-full object-cover"
                />
              ) : (
                (program.companyName || "C").substring(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  {program.title}
                </h3>
                <Badge variant={statusConfig.variant} size="sm" hasDot>
                  {statusConfig.label}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                <span className="font-semibold text-slate-700">
                  Sponsor: {program.companyName || "Perusahaan Sponsor"}
                </span>
                {program.targetCity && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {program.targetCity}
                  </span>
                )}
                {focusConfig && (
                  <Badge variant={focusConfig.variant} size="sm">
                    {focusConfig.label}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (Seragam dengan role CSR Admin: tanpa ikon, active navy) */}
        <div className="px-6 border-b border-[#E8E8EA] flex items-center gap-4 sm:gap-7 bg-[#F9F9FB] overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("activities")}
            className={`py-3.5 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeTab === "activities"
                ? "border-[#181343] text-[#181343] font-extrabold"
                : "border-transparent text-slate-500 hover:text-[#181343]"
            }`}
          >
            Log &amp; Bukti Kegiatan Lapangan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("finances")}
            className={`py-3.5 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeTab === "finances"
                ? "border-[#181343] text-[#181343] font-extrabold"
                : "border-transparent text-slate-500 hover:text-[#181343]"
            }`}
          >
            Realisasi Dana &amp; Keuangan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`py-3.5 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeTab === "overview"
                ? "border-[#181343] text-[#181343] font-extrabold"
                : "border-transparent text-slate-500 hover:text-[#181343]"
            }`}
          >
            Ringkasan &amp; Status Pelaksanaan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`py-3.5 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeTab === "reviews"
                ? "border-[#181343] text-[#181343] font-extrabold"
                : "border-transparent text-slate-500 hover:text-[#181343]"
            }`}
          >
            Suara &amp; Ulasan Masyarakat
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "activities" ? (
          <div className="flex-1 overflow-y-auto p-6">
            <ActivityTimeline
              programId={program.id}
              programTitle={program.title}
              role="PARTNER"
              collaborationId={program.collaborationId}
              onNavigateToFinances={() => setActiveTab("finances")}
              onActivityChanged={onSuccess}
            />
          </div>
        ) : activeTab === "finances" ? (
          <div className="flex-1 overflow-y-auto p-6">
            <ProgramFinancesTab
              programId={program.id}
              programTitle={program.title}
              agreedBudget={program.budget || "0"}
              role="PARTNER"
              onFinancesUpdated={onSuccess}
            />
          </div>
        ) : activeTab === "reviews" ? (
          <div className="flex-1 overflow-y-auto p-6">
            <BeneficiaryReviewsTab
              programId={program.id}
              programTitle={program.title}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Progress Serapan Anggaran Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-teal-950 text-white space-y-4 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-400" />
                  Laporan Penyerapan Anggaran Kegiatan
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("finances")}
                  className="text-xs font-bold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 hover:bg-teal-500/30 transition-all flex items-center gap-1"
                >
                  Detail Keuangan & Nota →
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Dana Terpakai Saat Ini</span>
                    <span className="text-xl font-extrabold text-emerald-400">
                      {formatRupiah(currentSpentNum)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Total Pagu Disepakati</span>
                    <span className="text-sm font-bold text-slate-200">
                      {formatRupiah(program.budget)}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Program Information Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Jadwal Pelaksanaan
                </span>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  {program.startDate && program.endDate
                    ? `${formatDate(program.startDate)} - ${formatDate(program.endDate)}`
                    : "Belum ditentukan"}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Target Penerima
                </span>
                <div className="text-xs font-bold text-slate-800 truncate flex items-center gap-1" title={program.targetBeneficiaries || undefined}>
                  <Users className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  {program.targetBeneficiariesCount !== null && program.targetBeneficiariesCount !== undefined
                    ? `${program.targetBeneficiariesCount.toLocaleString("id-ID")} penerima${program.targetBeneficiaries ? ` (${program.targetBeneficiaries})` : ""}`
                    : program.targetBeneficiaries || "-"}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  Dokumen Legal MoU
                </span>
                {program.collaborationMouUrl ? (
                  <a
                    href={program.collaborationMouUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" /> Buka Berkas
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 italic">Belum terlampir</span>
                )}
              </div>
            </div>

            {/* Form Pelaporan Lapangan Mitra */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                Laporan Kemajuan Program dari Lapangan
              </h4>

              {/* Status Program Selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Status Pelaksanaan di Lapangan
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(["PLANNED", "IN_PROGRESS", "COMPLETED", "ON_HOLD", "CANCELLED"] as ProgramStatus[]).map((st) => {
                    const cfg = PROGRAM_STATUS_CONFIG[st];
                    const isSelected = status === st;
                    return (
                      <button
                        type="button"
                        key={st}
                        onClick={() => setStatus(st)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${isSelected
                            ? "border-teal-600 bg-teal-50 text-teal-800 shadow-xs"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                          }`}
                      >
                        <span>{cfg.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-teal-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spent Budget & Actual Beneficiaries Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Update Pengeluaran Dana Lapangan (Rp)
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
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Pagu anggaran: {formatRupiah(program.budget)}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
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
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Target:{" "}
                    {program.targetBeneficiariesCount !== null &&
                    program.targetBeneficiariesCount !== undefined
                      ? `${program.targetBeneficiariesCount.toLocaleString("id-ID")} penerima`
                      : program.targetBeneficiaries || "-"}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Rincian Penerima Manfaat Terjangkau
                </label>
                <input
                  type="text"
                  maxLength={255}
                  value={actualBeneficiaries}
                  onChange={(e) => setActualBeneficiaries(e.target.value)}
                  placeholder="Contoh: 100 pelajar, 30 masyarakat pesisir"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              {/* Progress Notes / Description */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Laporan Progres / Milestone Terbaru
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Tuliskan capaian kegiatan lapangan, milestone yang telah diselesaikan, atau kendala yang dihadapi..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* Footer Submit */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
                className="text-xs font-semibold"
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                {isSubmitting ? "Menyimpan Laporan..." : "Kirim Laporan Progres"}
              </Button>
            </div>
          </form>
        )}
      </div>
      </div>
    </ModalPortal>
  );
}
