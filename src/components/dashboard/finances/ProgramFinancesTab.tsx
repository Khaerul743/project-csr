"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Coins,
  TrendingUp,
  ReceiptText,
  Wallet,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ExternalLink,
  ShieldCheck,
  XCircle,
  Eye,
  ArrowRight,
  FileText,
  CreditCard,
  Percent,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportDisputeModal } from "../disputes/ReportDisputeModal";
import {
  ProgramDisputeItem,
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_STATUS_CONFIG,
  DISPUTE_ACTION_LABELS,
} from "../disputes/types";
import { ProgramStageItem, cleanStageTitle } from "../activities/types";
import {
  ProgramFinancesData,
  ProgramDisbursementItem,
  ProgramExpenseItem,
  DISBURSEMENT_STATUS_CONFIG,
  EXPENSE_CATEGORY_CONFIG,
  EXPENSE_VERIFICATION_CONFIG,
  ExpenseCategory,
  formatFinanceDate,
  computeTrancheAllocations,
} from "./types";
import { formatRupiah } from "../company/helpers";
import { DisburseFundModal } from "./DisburseFundModal";
import { ConfirmDisbursementModal } from "./ConfirmDisbursementModal";
import { AddExpenseModal } from "./AddExpenseModal";
import { VerifyExpenseModal } from "./VerifyExpenseModal";

interface ProgramFinancesTabProps {
  programId: string;
  programTitle: string;
  agreedBudget: number | string;
  role: "COMPANY" | "PARTNER";
  isManagement?: boolean;
  onFinancesUpdated?: () => void;
}

export function ProgramFinancesTab({
  programId,
  programTitle,
  agreedBudget,
  role,
  isManagement = false,
  onFinancesUpdated,
}: ProgramFinancesTabProps) {
  const [data, setData] = useState<ProgramFinancesData | null>(null);
  const [stages, setStages] = useState<ProgramStageItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active sub-section
  const [subSection, setSubSection] = useState<"disbursements" | "expenses">("disbursements");

  // Modals
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);
  const [confirmDisbursementItem, setConfirmDisbursementItem] =
    useState<ProgramDisbursementItem | null>(null);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [verifyExpenseItem, setVerifyExpenseItem] = useState<ProgramExpenseItem | null>(null);
  const [isReportDisputeModalOpen, setIsReportDisputeModalOpen] = useState(false);
  const [disputes, setDisputes] = useState<ProgramDisputeItem[]>([]);

  // Photo preview modal state
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [previewPhotoTitle, setPreviewPhotoTitle] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && previewPhotoUrl) {
        setPreviewPhotoUrl(null);
      }
    };
    if (previewPhotoUrl) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewPhotoUrl]);

  const fetchFinances = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const [res, stagesRes, disputesRes] = await Promise.all([
        fetch(`/api/programs/${programId}/finances`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`/api/programs/${programId}/stages`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`/api/programs/${programId}/disputes`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!res.ok) {
        throw new Error("Gagal mengambil data keuangan program");
      }

      const json = await res.json();
      setData(json.data);

      if (stagesRes.ok) {
        const stagesJson = await stagesRes.json();
        setStages(Array.isArray(stagesJson.data) ? stagesJson.data : []);
      }
      if (disputesRes.ok) {
        const disputesJson = await disputesRes.json();
        setDisputes(Array.isArray(disputesJson.data) ? disputesJson.data : []);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan memuat data keuangan");
    } finally {
      setIsLoading(false);
    }
  }, [programId]);

  useEffect(() => {
    if (programId) {
      fetchFinances();
    }
  }, [programId, fetchFinances]);

  const handleActionSuccess = () => {
    fetchFinances();
    if (onFinancesUpdated) {
      onFinancesUpdated();
    }
  };

  const summary = data?.summary || {
    agreedBudget: Number(agreedBudget) || 0,
    totalDisbursed: 0,
    totalConfirmedReceived: 0,
    totalPendingConfirmation: 0,
    totalExpensesReported: 0,
    totalExpensesVerified: 0,
    remainingPartnerBalance: 0,
    unreleasedBudget: Number(agreedBudget) || 0,
    absorptionRate: 0,
  };

  const disbursements = data?.disbursements || [];
  const expenses = data?.expenses || [];

  const nextTrancheNumber = disbursements.length + 1;
  const disbursementPercent =
    summary.agreedBudget > 0
      ? Math.min(100, Math.round((summary.totalConfirmedReceived / summary.agreedBudget) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Financial Summary Metric Cards (Calm Blue SIPENA Soft Theme matching Activity Notification) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Pagu Anggaran */}
        <div className="p-4 sm:p-4.5 rounded-2xl bg-[#EAF2FC] border border-[#DCE5F0] shadow-2xs hover:shadow-xs hover:border-[#BED5EE] transition-all duration-200 space-y-2 flex flex-col justify-between group">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold text-slate-600">Pagu Disepakati</span>
            <div className="w-8 h-8 rounded-full bg-[#1769B2] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Coins className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-lg sm:text-xl font-black text-[#102C59] tabular-nums tracking-tight truncate">
              {formatRupiah(summary.agreedBudget)}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Total komitmen CSR final
            </p>
          </div>
        </div>

        {/* Card 2: Dana Telah Masuk Kas Mitra */}
        <div className="p-4 sm:p-4.5 rounded-2xl bg-[#EAF2FC] border border-[#DCE5F0] shadow-2xs hover:shadow-xs hover:border-[#BED5EE] transition-all duration-200 space-y-2 flex flex-col justify-between group">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold text-slate-600">Diterima Kas Mitra</span>
            <div className="w-8 h-8 rounded-full bg-[#1769B2] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Wallet className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-lg sm:text-xl font-black text-[#102C59] tabular-nums tracking-tight truncate">
              {formatRupiah(summary.totalConfirmedReceived)}
            </div>
            <div className="flex items-center justify-between text-[11px] font-medium pt-0.5">
              <span className="text-[#1769B2] font-bold">{disbursementPercent}% terealisasi</span>
              {summary.totalPendingConfirmation > 0 && (
                <span className="text-amber-700 font-bold bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded-md">
                  +{formatRupiah(summary.totalPendingConfirmation)} proses
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Realisasi Pengeluaran Terverifikasi */}
        <div className="p-4 sm:p-4.5 rounded-2xl bg-[#EAF2FC] border border-[#DCE5F0] shadow-2xs hover:shadow-xs hover:border-[#BED5EE] transition-all duration-200 space-y-2 flex flex-col justify-between group">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold text-slate-600">Realisasi Anggaran</span>
            <div className="w-8 h-8 rounded-full bg-[#1769B2] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <ReceiptText className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-lg sm:text-xl font-black text-[#102C59] tabular-nums tracking-tight truncate">
              {formatRupiah(summary.totalExpensesVerified)}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              <span className="text-[#1769B2] font-bold">{summary.absorptionRate}%</span> terverifikasi
              {summary.totalExpensesReported > summary.totalExpensesVerified && (
                <span className="block text-[10px] text-slate-500">
                  Total nota diajukan: {formatRupiah(summary.totalExpensesReported)}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Card 4: Sisa Kas di Tangan Mitra */}
        <div className="p-4 sm:p-4.5 rounded-2xl bg-[#EAF2FC] border border-[#DCE5F0] shadow-2xs hover:shadow-xs hover:border-[#BED5EE] transition-all duration-200 space-y-2 flex flex-col justify-between group">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-semibold text-slate-600">Sisa Saldo Kas</span>
            <div className="w-8 h-8 rounded-full bg-[#1769B2] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-lg sm:text-xl font-black text-[#102C59] tabular-nums tracking-tight truncate">
              {formatRupiah(summary.remainingPartnerBalance)}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Kas aktif dipegang mitra
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bars Deck */}
      <div className="p-4 rounded-2xl bg-white border border-[#D9E8F9] shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#0A2558]">
            Akuntabilitas Siklus Dana CSR:
          </span>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10519B]" />
              Penyaluran Kas: {disbursementPercent}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1769B2]" />
              Serapan Nota: {summary.absorptionRate}%
            </span>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
          <div
            className="h-full bg-[#10519B] transition-all duration-500 rounded-full"
            style={{ width: `${Math.min(disbursementPercent, 100)}%` }}
            title={`Penyaluran Dana: ${disbursementPercent}%`}
          />
        </div>
      </div>

      {/* Sub-Section Switcher & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#D9E8F9] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubSection("disbursements")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              subSection === "disbursements"
                ? "bg-[#10519B] text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Dana Termin ({disbursements.length})
          </button>

          <button
            type="button"
            onClick={() => setSubSection("expenses")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              subSection === "expenses"
                ? "bg-[#10519B] text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <ReceiptText className="w-3.5 h-3.5" />
            Pengeluaran &amp; Nota ({expenses.length})
          </button>
        </div>

        {/* Action Button depending on Role */}
        <div>
          {role === "COMPANY" && !isManagement && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsDisburseModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5 shrink-0" />}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-xs"
            >
              Salurkan Dana Termin Baru
            </Button>
          )}

          {role === "PARTNER" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsAddExpenseModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5 shrink-0" />}
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs shadow-xs"
            >
              Catat Pengeluaran & Nota
            </Button>
          )}

          {!isManagement && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReportDisputeModalOpen(true)}
              leftIcon={<ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
              className="text-xs font-bold border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300 cursor-pointer"
            >
              Laporkan Masalah
            </Button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
          <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium">Memuat data realisasi keuangan...</span>
        </div>
      ) : subSection === "disbursements" ? (
        /* SECTION 1: DISBURSEMENTS (PENYALURAN TERMIN) */
        <div className="space-y-3">
          {disbursements.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
              <Wallet className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">
                Belum ada penyaluran dana termin
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                {role === "COMPANY" && !isManagement
                  ? "Salurkan dana tahap pertama (DP) beserta bukti transfer agar dapat segera digunakan oleh mitra."
                  : role === "COMPANY"
                    ? "Tim operasional perusahaan (CSR Admin) belum mencatat penyaluran dana termin untuk program ini."
                    : "Menunggu perusahaan mencairkan dana termin pertama ke rekening yayasan/mitra."}
              </p>
              {role === "COMPANY" && !isManagement && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsDisburseModalOpen(true)}
                  leftIcon={<Plus className="w-3.5 h-3.5 shrink-0" />}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                >
                  Salurkan Termin 1
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {disbursements.map((d) => {
                const statusCfg =
                  DISBURSEMENT_STATUS_CONFIG[d.status] || {
                    label: d.status,
                    variant: "slate" as const,
                  };

                return (
                  <div
                    key={d.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center font-extrabold text-teal-700 text-xs shrink-0">
                          T{d.trancheNumber || 1}
                        </div>
                        <div>
                          <h4 className="text-xs font-extrabold text-slate-900">
                            {d.trancheName}
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatFinanceDate(d.disbursedDate)}
                            </span>
                            {d.bankName && (
                              <span>• {d.bankName} {d.bankAccountNumber ? `(${d.bankAccountNumber})` : ""}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xs font-black text-emerald-700 block">
                            {formatRupiah(d.amount)}
                          </span>
                          <Badge variant={statusCfg.variant} size="sm" hasDot>
                            {statusCfg.label}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Additional Notes or Info */}
                    {d.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="font-semibold text-slate-700">Pesan:</span> {d.notes}
                      </p>
                    )}

                    {/* Confirmation status details + Sisa Dana Termin (Rollover) */}
                    {d.status === "CONFIRMED" && (() => {
                      const trancheInfo = computeTrancheAllocations(disbursements, expenses).find(
                        (t) => t.id === d.id
                      );
                      const trancheRemaining = trancheInfo?.remaining ?? Number(d.amount || 0);
                      const rolloverIn = trancheInfo?.rolloverIn ?? 0;
                      return (
                        <div className="text-[11px] text-teal-800 bg-teal-50/70 p-2.5 rounded-xl border border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">
                                Terkonfirmasi Masuk Kas Mitra pada {formatFinanceDate(d.confirmedAt)}
                              </span>
                              {d.confirmedNotes && (
                                <p className="text-teal-700 mt-0.5">{d.confirmedNotes}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 bg-white/80 border border-teal-200/80 px-2.5 py-1 rounded-lg">
                            <span className="text-teal-700">
                              Sisa Termin{rolloverIn > 0 ? " (+Rollover)" : ""}:
                            </span>
                            <strong className="text-teal-950 tabular-nums">
                              {formatRupiah(trancheRemaining)}
                            </strong>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Footer Actions: Proof photo, Signature & Confirm button */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {d.transferProofUrl ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewPhotoUrl(d.transferProofUrl || "");
                              setPreviewPhotoTitle(`Slip Transfer: ${d.trancheName}`);
                            }}
                            className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Lihat Slip Transfer
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Tanpa lampiran slip transfer
                          </span>
                        )}
                        {d.status === "CONFIRMED" && d.confirmedSignatureUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewPhotoUrl(d.confirmedSignatureUrl || "");
                              setPreviewPhotoTitle(
                                `Tanda Tangan Digital: ${d.confirmedSignerName || d.confirmedByName || "Mitra"}`
                              );
                            }}
                            className="text-xs font-bold text-[#10519B] hover:text-[#0A2558] bg-blue-50 hover:bg-blue-100/80 border border-blue-200/80 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>
                              TTD Digital ({d.confirmedSignerName || d.confirmedByName || "Mitra"})
                            </span>
                          </button>
                        )}
                      </div>

                      {/* Partner action: Confirm receipt if PENDING */}
                      {d.status === "PENDING" && role === "PARTNER" && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => setConfirmDisbursementItem(d)}
                          leftIcon={<CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                          className="bg-[#10519B] hover:bg-[#0D427D] text-white text-xs py-1 h-8 rounded-xl font-bold cursor-pointer shadow-xs transition-all"
                        >
                          Konfirmasi Terima Dana
                        </Button>
                      )}

                      {/* Company indicator when pending */}
                      {d.status === "PENDING" && role === "COMPANY" && (
                        <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/80 font-medium">
                          Menunggu mitra cek rekening & konfirmasi
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* SECTION 2: EXPENSES & RECEIPTS (SERAPAN & NOTA) */
        <div className="space-y-3">
          {expenses.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
              <ReceiptText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">
                Belum ada nota pengeluaran tercatat
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                {role === "PARTNER"
                  ? "Catat setiap pembelanjaan operasional, material, honor fasilitator, atau logistik kegiatan dengan melampirkan foto nota fisik."
                  : "Mitra pelaksana belum mengunggah laporan kwitansi / nota belanja program ini."}
              </p>
              {role === "PARTNER" && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddExpenseModalOpen(true)}
                  leftIcon={<Plus className="w-3.5 h-3.5 shrink-0" />}
                  className="bg-teal-600 hover:bg-teal-700 text-white text-xs"
                >
                  Catat Pengeluaran Pertama
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((exp) => {
                const catCfg =
                  EXPENSE_CATEGORY_CONFIG[exp.category as ExpenseCategory] || {
                    label: exp.category,
                    variant: "slate" as const,
                  };

                const verCfg =
                  EXPENSE_VERIFICATION_CONFIG[exp.verificationStatus] || {
                    label: exp.verificationStatus,
                    variant: "slate" as const,
                  };

                return (
                  <div
                    key={exp.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={catCfg.variant} size="sm">
                            {catCfg.label}
                          </Badge>
                          {exp.stageTitle && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EDF6FF] border border-[#DBEAFE] text-[#10519B] text-[11px] font-semibold">
                              <Layers className="w-3 h-3 shrink-0" />
                              {exp.stageOrderIndex ? `Tahap ${exp.stageOrderIndex}: ` : ""}
                              {cleanStageTitle(exp.stageTitle) || exp.stageTitle}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatFinanceDate(exp.expenseDate)}
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900">
                          {exp.title}
                        </h4>
                        {exp.description && (
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {exp.description}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-slate-900 block">
                          {formatRupiah(exp.amount)}
                        </span>
                        <Badge variant={verCfg.variant} size="sm" hasDot>
                          {verCfg.label}
                        </Badge>
                      </div>
                    </div>

                    {/* Verification result details */}
                    {exp.verificationNotes && (
                      <div
                        className={`text-[11px] p-2.5 rounded-xl border flex items-start gap-2 ${
                          exp.verificationStatus === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                            : "bg-rose-50 text-rose-800 border-rose-100"
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">
                            Catatan Tim Verifikasi Perusahaan:
                          </span>
                          <p className="mt-0.5">{exp.verificationNotes}</p>
                        </div>
                      </div>
                    )}

                    {/* Footer: Receipt photo preview, Signature & Verify button for company */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {exp.receiptUrl ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewPhotoUrl(exp.receiptUrl);
                              setPreviewPhotoTitle(`Nota: ${exp.title}`);
                            }}
                            className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ReceiptText className="w-3.5 h-3.5" /> Buka Foto Nota / Kwitansi
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Tanpa lampiran nota
                          </span>
                        )}
                        {exp.verificationStatus === "VERIFIED" && exp.verifiedSignatureUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewPhotoUrl(exp.verifiedSignatureUrl || "");
                              setPreviewPhotoTitle(
                                `Tanda Tangan Verifikator: ${exp.verifiedSignerName || exp.verifiedByName || "Perusahaan"}`
                              );
                            }}
                            className="text-xs font-bold text-[#10519B] hover:text-[#0A2558] bg-blue-50 hover:bg-blue-100/80 border border-blue-200/80 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>
                              TTD Verifikator ({exp.verifiedSignerName || exp.verifiedByName || "Perusahaan"})
                            </span>
                          </button>
                        )}
                      </div>

                      {/* Company action: Verify if PENDING */}
                      {role === "COMPANY" && !isManagement && exp.verificationStatus === "PENDING" && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => setVerifyExpenseItem(exp)}
                          leftIcon={<ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
                          className="bg-[#10519B] hover:bg-[#0D427D] text-white text-xs py-1 h-8 rounded-xl font-bold cursor-pointer shadow-xs transition-all"
                        >
                          Verifikasi Nota
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Disburse Fund Modal (Company) */}
      <DisburseFundModal
        isOpen={isDisburseModalOpen}
        onClose={() => setIsDisburseModalOpen(false)}
        programId={programId}
        nextTrancheNumber={nextTrancheNumber}
        remainingBudget={summary.unreleasedBudget}
        onSuccess={handleActionSuccess}
      />

      {/* MODAL 2: Confirm Disbursement Modal (Partner) */}
      <ConfirmDisbursementModal
        isOpen={!!confirmDisbursementItem}
        onClose={() => setConfirmDisbursementItem(null)}
        programId={programId}
        disbursement={confirmDisbursementItem}
        onSuccess={handleActionSuccess}
      />

      {/* MODAL 3: Add Expense Modal (Partner) */}
      <AddExpenseModal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        programId={programId}
        disbursements={disbursements}
        expenses={expenses}
        stages={stages}
        partnerBalance={summary.remainingPartnerBalance}
        onSuccess={handleActionSuccess}
      />

      {/* MODAL 4: Verify Expense Modal (Company) */}
      <VerifyExpenseModal
        isOpen={!!verifyExpenseItem}
        onClose={() => setVerifyExpenseItem(null)}
        programId={programId}
        expense={verifyExpenseItem}
        onSuccess={handleActionSuccess}
      />

      {/* Riwayat Laporan Masalah / Sengketa Keuangan Program */}
      {disputes.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <h4 className="text-xs sm:text-sm font-bold text-[#0A2558]">
                Riwayat Laporan Masalah &amp; Tindak Lanjut Super Admin ({disputes.length})
              </h4>
            </div>
          </div>

          <div className="space-y-2.5">
            {disputes.map((disp) => {
              const statusCfg = DISPUTE_STATUS_CONFIG[disp.status] || {
                label: disp.status,
                variant: "slate" as const,
              };
              return (
                <div
                  key={disp.id}
                  className="p-3.5 rounded-xl bg-white border border-rose-100 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#0A2558]">{disp.title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {DISPUTE_CATEGORY_LABELS[disp.category] || disp.category}
                      </span>
                    </div>
                    <Badge variant={statusCfg.variant} size="sm" hasDot>
                      {statusCfg.label}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{disp.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Dilaporkan oleh: <strong className="text-slate-700">{disp.reporterName || disp.reporterSide}</strong> ({formatFinanceDate(disp.createdAt)})
                    </span>
                    {disp.evidenceUrl && (
                      <a
                        href={disp.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#10519B] hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Lihat Bukti
                      </a>
                    )}
                  </div>
                  {disp.adminResolutionNotes && (
                    <div className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-200/70 text-[11px] text-[#0A2558]">
                      <strong className="font-bold">Tindak Lanjut Super Admin: </strong>
                      {disp.adminResolutionNotes}
                      {disp.actionTaken !== "NONE" && (
                        <span className="block mt-1 font-semibold text-rose-700">
                          Sanksi: {DISPUTE_ACTION_LABELS[disp.actionTaken]}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: Report Dispute */}
      <ReportDisputeModal
        isOpen={isReportDisputeModalOpen}
        onClose={() => setIsReportDisputeModalOpen(false)}
        programId={programId}
        programTitle={programTitle}
        role={role}
        onSuccess={handleActionSuccess}
      />

      {/* MODAL 5: Photo Lightbox Preview */}
      {previewPhotoUrl && mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setPreviewPhotoUrl(null)}
          >
            <div
              className="relative bg-white rounded-3xl overflow-hidden max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-[#D9E8F9] animate-in zoom-in-95 duration-150 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-[#D9E8F9] flex items-center justify-between bg-[#F8FAFD]">
                <div className="flex items-center gap-3 min-w-0 pr-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#10519B] flex items-center justify-center shrink-0 shadow-xs">
                    <ReceiptText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#0A2558] truncate">
                      {previewPhotoTitle}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate">
                      Dokumen lampiran bukti pemindahbukuan dana / nota kas program
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={previewPhotoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-[#10519B] hover:text-[#0D427D] border border-blue-200/60 text-xs font-bold transition-all"
                    title="Buka dokumen di tab baru"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Buka Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPhotoUrl(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                    aria-label="Tutup Pratinjau"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#F8FAFD]/60">
                <div className="relative max-w-full flex items-center justify-center">
                  <img
                    src={previewPhotoUrl}
                    alt={previewPhotoTitle}
                    className="max-h-[66vh] w-auto max-w-full object-contain rounded-2xl shadow-md border border-[#D9E8F9] bg-white"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-[#D9E8F9] bg-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Dokumen tercatat &amp; terverifikasi dalam sistem pembukuan keuangan SIPENA</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewPhotoUrl(null)}
                  className="w-full sm:w-auto text-xs font-bold border-[#D9E8F9] hover:bg-slate-50 text-slate-700 rounded-xl"
                >
                  Tutup Pratinjau
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
