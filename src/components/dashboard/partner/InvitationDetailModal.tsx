"use client";

import React from "react";
import {
  X,
  Building2,
  Calendar,
  Wallet,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Send,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalPortal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { PartnerOpportunityInvitationItem, OpportunityItem } from "./types";
import {
  formatRupiah,
  formatDate,
  INVITATION_STATUS_CONFIG,
  FOCUS_AREA_CONFIG,
} from "./helpers";
import { CsrFocusArea } from "@/db/schema/csr-focus-areas";

interface InvitationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: PartnerOpportunityInvitationItem | null;
  opportunityMatch?: OpportunityItem | null;
  onAccept: (invitation: PartnerOpportunityInvitationItem) => void;
  onDecline: (invitation: PartnerOpportunityInvitationItem) => void;
  onApplyProposal: (invitation: PartnerOpportunityInvitationItem) => void;
  onViewOpportunity?: (invitation: PartnerOpportunityInvitationItem) => void;
  onViewCompany?: (companyId: string) => void;
}

export function InvitationDetailModal({
  isOpen,
  onClose,
  invitation,
  opportunityMatch,
  onAccept,
  onDecline,
  onApplyProposal,
  onViewOpportunity,
  onViewCompany,
}: InvitationDetailModalProps) {
  if (!isOpen || !invitation) return null;

  const statusCfg = INVITATION_STATUS_CONFIG[invitation.status] || {
    label: invitation.status,
    variant: "slate" as const,
  };

  const isPending = invitation.status === "INVITED";
  const isAccepted = invitation.status === "ACCEPTED";
  const isDeclined = invitation.status === "DECLINED";
  const isOverdue = invitation.status === "OVERDUE";

  const focusArea = (invitation.opportunityFocusArea || opportunityMatch?.focusArea) as
    | CsrFocusArea
    | undefined;
  const focusConfig = focusArea ? FOCUS_AREA_CONFIG[focusArea] : null;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3 min-w-0">
            {invitation.companyLogo ? (
              <img
                src={invitation.companyLogo}
                alt={invitation.companyName || "Perusahaan"}
                className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-[#0A2558] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                {(invitation.companyName || "P").trim().charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-[#0A2558] truncate">
                  {invitation.companyName || "Perusahaan Sponsor"}
                </h3>
                {invitation.companyCity && (
                  <span className="text-xs text-slate-500">• {invitation.companyCity}</span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Undangan penawaran kolaborasi resmi program CSR
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={statusCfg.variant} size="md" hasDot>
              {statusCfg.label}
            </Badge>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Modal */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* Judul & Kategori */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {focusConfig && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EDF6FF] text-[#10519B] border border-[#DBEAFE]">
                  {focusConfig.label}
                </span>
              )}
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                Peluang Kemitraan Langsung
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A2558] leading-snug">
              {invitation.opportunityTitle || "Inisiatif CSR"}
            </h2>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
            <div className="space-y-1">
              <span className="text-slate-500 font-medium block">Alokasi Pagu Anggaran</span>
              <div className="text-sm font-extrabold text-[#0A2558] tabular-nums">
                {formatRupiah(invitation.opportunityBudget)}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 font-medium block">Batas Waktu Respons</span>
              <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {invitation.responseDeadline
                    ? formatDate(invitation.responseDeadline)
                    : "Sesuai Kesepakatan"}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 font-medium block">Tanggal Undangan Masuk</span>
              <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{formatDate(invitation.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Pesan Resmi Pengundang */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Naskah Undangan dari Perusahaan</span>
            </h4>
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {invitation.message ||
                "Perusahaan mengundang lembaga Anda untuk mengajukan proposal program CSR pada inisiatif ini."}
            </div>
          </div>

          {/* Deskripsi Inisiatif Peluang (Jika ada) */}
          {invitation.opportunityDescription && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Ruang Lingkup Inisiatif CSR</span>
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {invitation.opportunityDescription}
              </p>
            </div>
          )}

          {/* Riwayat Respons Mitra (Jika sudah pernah direspons) */}
          {invitation.responseMessage && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10519B] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Riwayat Respons Resmi Organisasi Anda</span>
                </h4>
                {invitation.respondedAt && (
                  <span className="text-[11px] text-slate-500">
                    Dikirim pada {formatDate(invitation.respondedAt)}
                  </span>
                )}
              </div>
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  isAccepted
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                    : "bg-rose-50/50 border-rose-200 text-rose-950"
                }`}
              >
                {invitation.responseMessage}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Tutup
            </Button>
            {onViewOpportunity && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onViewOpportunity(invitation);
                }}
                leftIcon={<FileText className="w-3.5 h-3.5 text-[#10519B]" />}
                className="text-xs font-semibold text-[#0A2558] border-[#CBE7FD] hover:bg-[#EDF6FF] rounded-xl cursor-pointer"
              >
                Lihat Detail Peluang
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isPending && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onDecline(invitation);
                  }}
                  className="text-xs font-semibold text-rose-700 border-rose-200 hover:bg-rose-50 rounded-xl px-4 py-2"
                >
                  Tolak Undangan
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onAccept(invitation);
                  }}
                  className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-4 py-2 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Terima Undangan</span>
                </Button>
              </>
            )}

            {isAccepted && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  onApplyProposal(invitation);
                }}
                className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-4 py-2 flex items-center gap-1.5"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Lanjut Buat / Lihat Proposal</span>
              </Button>
            )}
          </div>
        </div>
      </div>
      </div>
    </ModalPortal>
  );
}
