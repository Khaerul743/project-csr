"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Send,
  CheckCircle2,
  XCircle,
  Building2,
  Calendar,
  Wallet,
  Clock,
  Sparkles,
  RotateCcw,
  AlertCircle,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PartnerOpportunityInvitationItem } from "./types";
import { formatRupiah, formatDate } from "./helpers";

interface RespondInvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: PartnerOpportunityInvitationItem | null;
  responseType: "ACCEPTED" | "DECLINED";
  organizationName?: string;
  onSuccess: (updatedInvitation?: any) => void;
  onProceedToProposal?: (invitation: PartnerOpportunityInvitationItem) => void;
}

export function RespondInvitationModal({
  isOpen,
  onClose,
  invitation,
  responseType,
  organizationName = "Yayasan / Lembaga Mitra",
  onSuccess,
  onProceedToProposal,
}: RespondInvitationModalProps) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Generate dynamic message template
  const generateTemplate = (type: "ACCEPTED" | "DECLINED") => {
    if (!invitation) return "";
    const company = invitation.companyName || "Perusahaan Mitra";
    const partner = organizationName || "Mitra Pelaksana";
    const program = invitation.opportunityTitle || "Inisiatif CSR";

    if (type === "ACCEPTED") {
      return `Yth. Tim ${company},

Terima kasih atas undangan dan kepercayaan yang diberikan kepada ${partner} untuk berkolaborasi dalam program CSR ${program}.

Dengan senang hati, kami menyambut baik kesempatan kerja sama ini dan bersedia melanjutkan ke tahap berikutnya. Kami berharap kolaborasi ini dapat memberikan dampak positif bagi masyarakat serta berjalan dengan baik sesuai tujuan yang telah direncanakan.

Kami menantikan koordinasi dan informasi lebih lanjut terkait tahapan kerja sama selanjutnya.

Hormat kami,
${partner}`;
    } else {
      return `Yth. Tim ${company},

Terima kasih atas undangan dan kesempatan yang telah diberikan kepada ${partner} untuk berkolaborasi dalam program CSR ${program}.

Setelah mempertimbangkan kesesuaian program dan kapasitas organisasi kami saat ini, dengan hormat kami mohon maaf karena belum dapat menerima tawaran kerja sama tersebut.

Kami sangat menghargai kepercayaan yang diberikan dan berharap dapat menjalin kesempatan kolaborasi pada kesempatan lainnya.

Hormat kami,
${partner}`;
    }
  };

  useEffect(() => {
    if (invitation && isOpen) {
      setMessage(generateTemplate(responseType));
      setErrorMsg(null);
    }
  }, [invitation, responseType, isOpen, organizationName]);

  if (!isOpen || !invitation) return null;

  const isAccept = responseType === "ACCEPTED";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setErrorMsg("Harap cantumkan naskah pesan respons resmi sebelum mengirim.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir. Silakan login kembali.");

      const res = await fetch(`/api/opportunities/my-invitations/${invitation.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: responseType,
          responseMessage: message.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengirimkan respons undangan.");
      }

      onSuccess(json.data);
      onClose();

      // If accepted and partner wants to proceed to proposal right away
      if (isAccept && onProceedToProposal) {
        onProceedToProposal(invitation);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses respons undangan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetToDefault = () => {
    setMessage(generateTemplate(responseType));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isAccept
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                  : "bg-rose-50 text-rose-700 border border-rose-200/80"
              }`}
            >
              {isAccept ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A2558]">
                {isAccept ? "Terima Undangan Kolaborasi" : "Tolak Undangan Kolaborasi"}
              </h3>
              <p className="text-xs text-slate-500">
                {isAccept
                  ? "Kirimkan naskah resmi penerimaan kerja sama kepada perusahaan sponsor"
                  : "Sampaikan konfirmasi ketidaksediaan organisasi secara profesional"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Ringkasan Undangan */}
          <div className="p-4 rounded-2xl bg-[#EDF6FF]/60 border border-[#DBEAFE] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#10519B]">
                  Ringkasan Penawaran Kerja Sama
                </span>
                <h4 className="font-bold text-sm text-[#0A2558]">
                  {invitation.opportunityTitle || "Inisiatif CSR"}
                </h4>
              </div>
              <Badge variant={isAccept ? "emerald" : "rose"} size="sm">
                {isAccept ? "Penerimaan" : "Penolakan"}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{invitation.companyName || "Perusahaan"}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-semibold">{formatRupiah(invitation.opportunityBudget)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  Batas: {invitation.responseDeadline ? formatDate(invitation.responseDeadline) : "Fleksibel"}
                </span>
              </div>
            </div>
          </div>

          {/* Form Penyuntingan Naskah Pesan Respons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#10519B]" />
                <span>Naskah Pesan Resmi (Dapat Disunting)</span>
              </label>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="text-[11px] font-semibold text-[#10519B] hover:underline flex items-center gap-1 cursor-pointer"
                title="Pulihkan pesan ke draf acuan awal"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Template</span>
              </button>
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={8}
              className="w-full text-xs sm:text-[13px] leading-relaxed p-4 rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] transition-all resize-none shadow-2xs font-normal"
              placeholder="Tuliskan naskah resmi respons undangan..."
            />

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
              <span>Variabel dinamis seperti nama mitra dan perusahaan terisi otomatis.</span>
              <span className="font-medium">{message.length} karakter</span>
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl"
          >
            Batal
          </Button>

          <Button
            type="button"
            variant={isAccept ? "primary" : "danger"}
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`text-xs font-bold rounded-xl px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-xs ${
              isAccept
                ? "bg-[#10519B] hover:bg-[#0C3D75] text-white"
                : "bg-rose-600 hover:bg-rose-700 text-white"
            }`}
          >
            {isSubmitting ? (
              <span>Mengirim...</span>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>{isAccept ? "Kirim Penerimaan Undangan" : "Kirim Penolakan Undangan"}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
