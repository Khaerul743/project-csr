"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ShieldAlert,
  AlertCircle,
  Upload,
  FileCheck2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalPortal } from "@/components/ui/modal";
import {
  DISPUTE_CATEGORY_LABELS,
  DisputeCategory,
  DisputeSeverity,
} from "./types";

interface ReportDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  programId: string;
  programTitle: string;
  role: "COMPANY" | "PARTNER";
  counterpartyName?: string | null;
  onSuccess: () => void;
}

const COMPANY_CATEGORIES: DisputeCategory[] = [
  "PENYALAHGUNAAN_DANA",
  "LAPORAN_FIKTIF",
  "MANGKIR_PELAKSANAAN",
  "PELANGGARAN_MOU",
  "LAINNYA",
];

const PARTNER_CATEGORIES: DisputeCategory[] = [
  "TERMIN_TIDAK_CAIR",
  "PELANGGARAN_MOU",
  "LAINNYA",
];

export function ReportDisputeModal({
  isOpen,
  onClose,
  programId,
  programTitle,
  role,
  counterpartyName,
  onSuccess,
}: ReportDisputeModalProps) {
  const availableCategories = role === "COMPANY" ? COMPANY_CATEGORIES : PARTNER_CATEGORIES;
  const [category, setCategory] = useState<DisputeCategory>(availableCategories[0]);
  const [severity, setSeverity] = useState<DisputeSeverity>("HIGH");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCategory(role === "COMPANY" ? COMPANY_CATEGORIES[0] : PARTNER_CATEGORIES[0]);
    setSeverity("HIGH");
    setTitle("");
    setDescription("");
    setEvidenceFile(null);
    setErrorMessage(null);
  }, [isOpen, role, programId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (title.trim().length < 5) {
      setErrorMessage("Judul laporan minimal 5 karakter.");
      return;
    }
    if (description.trim().length < 15) {
      setErrorMessage("Kronologi kejadian minimal 15 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir");

      let evidenceUrl: string | null = null;
      if (evidenceFile) {
        const fd = new FormData();
        fd.append("file", evidenceFile);
        fd.append("folder", "disputes");
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.data?.url) {
          throw new Error(uploadJson.message || "Gagal mengunggah lampiran bukti");
        }
        evidenceUrl = uploadJson.data.url;
      }

      const res = await fetch(`/api/programs/${programId}/disputes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category,
          severity,
          title: title.trim(),
          description: description.trim(),
          evidenceUrl,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengirim laporan pelanggaran");
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Terjadi kesalahan sistem");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-rose-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0A2558]">
                  Laporkan Masalah / Sengketa Program
                </h3>
                <p className="text-xs text-slate-500 font-medium line-clamp-1">
                  {programTitle}
                  {counterpartyName ? ` • Terlapor: ${counterpartyName}` : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Kategori Masalah <span className="text-rose-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DisputeCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {DISPUTE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Tingkat Urgensi <span className="text-rose-500">*</span>
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as DisputeSeverity)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                >
                  <option value="MEDIUM">Sedang</option>
                  <option value="HIGH">Tinggi</option>
                  <option value="CRITICAL">Kritis / Mendesak</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Judul Singkat Laporan <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  role === "COMPANY"
                    ? "Contoh: Mitra tidak dapat dihubungi setelah pencairan Termin 1"
                    : "Contoh: Pencairan Termin 2 tertunda melebihi jadwal MoU"
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Kronologi Lengkap &amp; Detail Kejadian <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan tanggal kejadian, nominal dana terkait, upaya konfirmasi yang sudah dilakukan, dan hal yang perlu ditindaklanjuti Super Admin..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Lampiran Bukti Pendukung (Opsional, JPG/PNG/PDF)
              </label>
              <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  {evidenceFile ? (
                    <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-xs text-slate-700 truncate">
                    {evidenceFile
                      ? evidenceFile.name
                      : "Pilih file tangkapan layar, mutasi, atau surat teguran..."}
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
                leftIcon={<Send className="w-3.5 h-3.5" />}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-4 text-xs font-bold cursor-pointer"
              >
                {isSubmitting ? "Mengirim Laporan..." : "Kirim ke Super Admin"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}

