"use client";

import React, { useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCcw,
  Users,
  Wallet,
  Building2,
  Camera,
  ExternalLink,
  Send,
  Eye,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PartnerProgramItem } from "../types";
import { ProgramActivityItem } from "../../activities/types";
import {
  formatRupiah,
  formatDate,
  parseCurrencyInput,
  formatCurrencyInput,
} from "../helpers";

interface ProgramReportingCenterTabProps {
  program: PartnerProgramItem;
  activities: ProgramActivityItem[];
  onAddActivity: () => void;
  onViewActivityDetail: (activity: ProgramActivityItem) => void;
  onProgramUpdated?: () => void;
}

export function ProgramReportingCenterTab({
  program,
  activities,
  onAddActivity,
  onViewActivityDetail,
  onProgramUpdated,
}: ProgramReportingCenterTabProps) {
  const [actualBeneficiaries, setActualBeneficiaries] = useState(
    program.actualBeneficiaries || ""
  );
  const [spentBudget, setSpentBudget] = useState(
    program.spentBudget ? String(parseFloat(program.spentBudget)) : "0"
  );
  const [reportNotes, setReportNotes] = useState(program.description || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // Group activities by verification status
  const verifiedActivities = activities.filter((a) => a.status === "VERIFIED");
  const pendingActivities = activities.filter((a) => a.status === "SUBMITTED");
  const revisionActivities = activities.filter(
    (a) => a.status === "REVISION_REQUESTED"
  );

  // Current report verification state
  // If there are pending activities or revisions, report is in that state
  const reportStatus =
    revisionActivities.length > 0
      ? "REVISION_REQUESTED"
      : pendingActivities.length > 0
      ? "UNDER_REVIEW"
      : verifiedActivities.length > 0
      ? "APPROVED"
      : "DRAFT";

  const getReportBadge = (st: string) => {
    switch (st) {
      case "APPROVED":
        return (
          <Badge variant="emerald" size="md" hasDot>
            Laporan Disetujui
          </Badge>
        );
      case "UNDER_REVIEW":
        return (
          <Badge variant="amber" size="md" hasDot>
            Sedang Diverifikasi
          </Badge>
        );
      case "REVISION_REQUESTED":
        return (
          <Badge variant="rose" size="md" hasDot>
            Memerlukan Perbaikan
          </Badge>
        );
      default:
        return (
          <Badge variant="slate" size="md">
            Draf Laporan
          </Badge>
        );
    }
  };

  const handleSubmitProgressReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedbackSuccess(null);
    setFeedbackError(null);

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
          spentBudget: parseCurrencyInput(spentBudget),
          actualBeneficiaries: actualBeneficiaries.trim() || null,
          description: reportNotes.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memperbarui laporan perkembangan program");
      }

      setFeedbackSuccess(
        "Laporan perkembangan dan realisasi program berhasil diajukan kepada perusahaan mitra!"
      );
      if (onProgramUpdated) onProgramUpdated();
    } catch (err: any) {
      setFeedbackError(err.message || "Terjadi kesalahan saat menyimpan laporan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDF6FF] text-[#10519B] flex items-center justify-center font-bold">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2558]">
              Pusat Pelaporan Perkembangan & Dokumentasi
            </h3>
            <p className="text-xs text-slate-500">
              Pengelolaan bukti kegiatan lapangan, serapan pagu anggaran, dan realisasi penerima manfaat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onAddActivity}
            className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Unggah Bukti Kegiatan</span>
          </Button>
        </div>
      </div>

      {/* 2. Ringkasan Status Verifikasi Laporan */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Status Pelaporan Saat Ini
            </span>
            <h4 className="text-base font-bold text-[#0A2558]">
              Evaluasi Laporan Berkala oleh Tim CSR Admin Perusahaan
            </h4>
          </div>
          <div className="shrink-0">{getReportBadge(reportStatus)}</div>
        </div>

        {/* 4 Kartu Metrik Pelaporan */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-slate-500 font-medium block">Total Bukti Diunggah</span>
            <div className="text-lg font-extrabold text-[#0A2558] tabular-nums">
              {activities.length} Kegiatan
            </div>
            <span className="text-[11px] text-slate-400">Termasuk foto & dokumen</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-slate-500 font-medium block">Bukti Disetujui</span>
            <div className="text-lg font-extrabold text-emerald-700 tabular-nums">
              {verifiedActivities.length} Terverifikasi
            </div>
            <span className="text-[11px] text-slate-400">Telah diverifikasi resmi</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-slate-500 font-medium block">Menunggu Verifikasi</span>
            <div className="text-lg font-extrabold text-amber-700 tabular-nums">
              {pendingActivities.length} Berkas
            </div>
            <span className="text-[11px] text-slate-400">Dalam antrean peninjauan</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-slate-500 font-medium block">Perlu Perbaikan</span>
            <div className="text-lg font-extrabold text-rose-700 tabular-nums">
              {revisionActivities.length} Catatan
            </div>
            <span className="text-[11px] text-slate-400">Harap revisi dokumen</span>
          </div>
        </div>
      </div>

      {/* 3. Form Pengisian Perkembangan Program (Realisasi Manfaat & Anggaran) */}
      <form
        onSubmit={handleSubmitProgressReport}
        className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-[#0A2558]">
              Formulir Pembaruan Realisasi Program & Narasi Lapangan
            </h4>
            <p className="text-xs text-slate-500">
              Isi realisasi penerima manfaat aktual dan serapan dana riil untuk dilaporkan kepada pihak perusahaan sponsor
            </p>
          </div>
        </div>

        {feedbackSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackSuccess}</span>
          </div>
        )}

        {feedbackError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Realisasi Penerima Manfaat */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#10519B]" />
              <span>Realisasi Penerima Manfaat Aktual</span>
            </label>
            <input
              type="text"
              value={actualBeneficiaries}
              onChange={(e) => setActualBeneficiaries(e.target.value)}
              placeholder="Contoh: 120 Nelayan & 35 Pengrajin Pesisir"
              className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
            />
            <span className="text-[11px] text-slate-500">
              Target Proposal: {program.targetBeneficiaries || "Belum ditentukan"}
            </span>
          </div>

          {/* Realisasi Anggaran / Dana Digunakan */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#10519B]" />
              <span>Realisasi Serapan Anggaran (Rp)</span>
            </label>
            <input
              type="text"
              value={formatCurrencyInput(spentBudget)}
              onChange={(e) =>
                setSpentBudget(String(parseCurrencyInput(e.target.value)))
              }
              placeholder="0"
              className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
            />
            <span className="text-[11px] text-slate-500">
              Pagu Kesepakatan: {formatRupiah(program.budget)}
            </span>
          </div>
        </div>

        {/* Narasi Ringkasan Perkembangan / Kendala Lapangan */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#10519B]" />
            <span>Ringkasan Kemajuan, Capaian & Kendala Lapangan</span>
          </label>
          <textarea
            value={reportNotes}
            onChange={(e) => setReportNotes(e.target.value)}
            rows={4}
            className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] resize-none"
            placeholder="Tuliskan perkembangan capaian lapangan, kendala cuaca/logistik jika ada, serta langkah lanjutan yang telah ditempuh..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
            className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? "Menyimpan..." : "Ajukan Laporan Perkembangan"}</span>
          </Button>
        </div>
      </form>

      {/* 4. Daftar Dokumen & Bukti Lapangan Terkini */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-[#0A2558]">
              Daftar Bukti & Dokumentasi Pelaksanaan Terunggah
            </h4>
            <p className="text-xs text-slate-500">
              Dokumen kegiatan yang telah diserahkan mitra untuk proses verifikasi pencairan dan audit
            </p>
          </div>
        </div>

        {activities.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-2">
            <Camera className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-600">Belum ada bukti kegiatan diunggah</p>
            <p className="text-[11px] text-slate-400">
              Gunakan tombol "Unggah Bukti Kegiatan" untuk menambahkan foto dan berkas pendukung.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((act) => (
              <div
                key={act.id}
                onClick={() => onViewActivityDetail(act)}
                className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50 transition cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h5 className="text-xs sm:text-sm font-bold text-[#0A2558] truncate">
                      {act.title}
                    </h5>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        act.status === "VERIFIED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : act.status === "REVISION_REQUESTED"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {act.status === "VERIFIED"
                        ? "Disetujui"
                        : act.status === "REVISION_REQUESTED"
                        ? "Perlu Perbaikan"
                        : "Menunggu Verifikasi"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-1">{act.description}</p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span>Tanggal: {formatDate(act.activityDate)}</span>
                    {act.fundsSpent && parseFloat(act.fundsSpent) > 0 && (
                      <span>Biaya: {formatRupiah(act.fundsSpent)}</span>
                    )}
                    {act.beneficiariesReached && (
                      <span>Manfaat: {act.beneficiariesReached}</span>
                    )}
                  </div>

                  {act.companyFeedback && (
                    <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 mt-1.5 italic">
                      Catatan Perusahaan: "{act.companyFeedback}"
                    </div>
                  )}
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs font-semibold text-[#10519B] flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat Rincian</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
