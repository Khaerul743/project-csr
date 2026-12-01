"use client";

import React, { useMemo } from "react";
import {
  History,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  Coins,
  MessageSquare,
  Building2,
  Calendar,
  Layers,
  Clock,
  ShieldCheck,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PartnerProgramItem } from "../types";
import { ProgramStageItem, ProgramActivityItem } from "../../activities/types";
import { formatDate } from "../helpers";

interface ProgramActivityHistoryTabProps {
  program: PartnerProgramItem;
  stages: ProgramStageItem[];
  activities: ProgramActivityItem[];
}

interface AuditEvent {
  id: string;
  title: string;
  description: string;
  actor: "PARTNER" | "COMPANY" | "SYSTEM";
  actorName: string;
  timestamp: Date;
  type: "STAGE_COMPLETED" | "REPORT_SUBMITTED" | "VERIFIED" | "REVISION_REQUESTED" | "DISBURSEMENT" | "NOTE";
  feedback?: string | null;
}

export function ProgramActivityHistoryTab({
  program,
  stages,
  activities,
}: ProgramActivityHistoryTabProps) {
  const auditLogs = useMemo<AuditEvent[]>(() => {
    const list: AuditEvent[] = [];

    // 1. Program Created
    list.push({
      id: "prog-created",
      title: "Inisiasi & Pembentukan Program Kolaborasi",
      description: `Program "${program.title}" resmi tercatat dalam sistem kerja sama CSR.`,
      actor: "SYSTEM",
      actorName: "Sistem SIPENA",
      timestamp: new Date(program.createdAt),
      type: "STAGE_COMPLETED",
    });

    // 2. Activity events (Submitted, Verified, Revision)
    activities.forEach((act) => {
      // Submission event
      list.push({
        id: `act-sub-${act.id}`,
        title: `Laporan Kegiatan Lapangan Diajukan: "${act.title}"`,
        description: act.description,
        actor: "PARTNER",
        actorName: "Mitra Pelaksana",
        timestamp: new Date(act.createdAt || act.activityDate),
        type: "REPORT_SUBMITTED",
      });

      // Verification event if verified
      if (act.status === "VERIFIED") {
        list.push({
          id: `act-ver-${act.id}`,
          title: `Bukti Kegiatan Lapangan Diverifikasi: "${act.title}"`,
          description: act.companyFeedback || "Bukti kegiatan telah diperiksa dan disetujui tim CSR perusahaan.",
          actor: "COMPANY",
          actorName: program.companyName || "CSR Admin Perusahaan",
          timestamp: new Date(act.updatedAt || act.createdAt),
          type: "VERIFIED",
          feedback: act.companyFeedback,
        });
      }

      // Revision event if requested
      if (act.status === "REVISION_REQUESTED") {
        list.push({
          id: `act-rev-${act.id}`,
          title: `Permintaan Revisi Bukti Lapangan: "${act.title}"`,
          description: act.companyFeedback || "Perusahaan meminta penyesuaian berkas atau dokumentasi kegiatan.",
          actor: "COMPANY",
          actorName: program.companyName || "CSR Admin Perusahaan",
          timestamp: new Date(act.updatedAt || act.createdAt),
          type: "REVISION_REQUESTED",
          feedback: act.companyFeedback,
        });
      }
    });

    // 3. Stage events
    stages.forEach((st, idx) => {
      if (st.status === "COMPLETED") {
        list.push({
          id: `stage-comp-${st.id}`,
          title: `Tahap #${idx + 1} Diselesaikan: "${st.title}"`,
          description: "Seluruh target dan eviden pelaksanaan pada tahapan ini telah terpenuhi.",
          actor: "PARTNER",
          actorName: "Mitra Pelaksana",
          timestamp: new Date(st.updatedAt || st.createdAt || Date.now()),
          type: "STAGE_COMPLETED",
        });
      }
    });

    // Sort descending by timestamp
    return list.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [program, stages, activities]);

  const getEventIcon = (type: AuditEvent["type"]) => {
    switch (type) {
      case "VERIFIED":
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case "REVISION_REQUESTED":
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
      case "REPORT_SUBMITTED":
        return <Upload className="w-4 h-4 text-[#10519B]" />;
      case "STAGE_COMPLETED":
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      default:
        return <Clock className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDF6FF] text-[#10519B] flex items-center justify-center font-bold">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2558]">
              Riwayat Aktivitas & Jejak Audit Program
            </h3>
            <p className="text-xs text-slate-500">
              Catatan kronologis seluruh interaksi, pengajuan laporan, dan verifikasi perusahaan
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Total <strong className="text-[#0A2558]">{auditLogs.length}</strong> catatan aktivitas
        </div>
      </div>

      {/* 2. Timeline List */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
        {auditLogs.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-2">
            <History className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-600">Belum ada riwayat aktivitas tercatat</p>
          </div>
        ) : (
          <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-slate-200 before:hidden sm:before:block">
            {auditLogs.map((log) => (
              <div key={log.id} className="relative sm:pl-12 space-y-2 group">
                {/* Dot / Icon Timeline */}
                <div className="hidden sm:flex absolute left-2 top-2 -translate-x-1/2 w-7 h-7 rounded-full bg-white border-2 border-slate-200 items-center justify-center shadow-xs z-10 group-hover:border-[#10519B] transition-colors">
                  {getEventIcon(log.type)}
                </div>

                {/* Log Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:border-[#10519B]/30 transition-all space-y-2 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          log.actor === "COMPANY"
                            ? "bg-[#EDF6FF] text-[#10519B] border border-[#DBEAFE]"
                            : log.actor === "PARTNER"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {log.actorName}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatDate(log.timestamp.toISOString())}</span>
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        log.type === "VERIFIED"
                          ? "text-emerald-700"
                          : log.type === "REVISION_REQUESTED"
                          ? "text-rose-700"
                          : "text-slate-600"
                      }`}
                    >
                      {log.type.replace(/_/g, " ")}
                    </span>
                  </div>

                  <h5 className="text-xs sm:text-sm font-bold text-[#0A2558]">{log.title}</h5>

                  <p className="text-xs text-slate-600 leading-relaxed">{log.description}</p>

                  {log.feedback && (
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 italic mt-2">
                      Catatan Arahan: "{log.feedback}"
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
