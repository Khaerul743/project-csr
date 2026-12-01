"use client";

import React, { useState } from "react";
import {
  Layers,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck2,
  Calendar,
  Sparkles,
  ChevronRight,
  Plus,
  Upload,
  ExternalLink,
  CheckSquare,
  ListTodo,
  TrendingUp,
  FileText,
  Building2,
  ShieldAlert,
  ArrowRight,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PartnerProgramItem } from "../types";
import {
  ProgramStageItem,
  ProgramActivityItem,
  cleanStageTitle,
} from "../../activities/types";
import { formatDate } from "../helpers";

interface ProgramStagesAndTodoListTabProps {
  program: PartnerProgramItem;
  stages: ProgramStageItem[];
  activities: ProgramActivityItem[];
  isLoading: boolean;
  onAddActivityForStage: (stageId: string) => void;
  onViewActivityDetail: (activity: ProgramActivityItem) => void;
  onRefresh: () => void;
}

export function ProgramStagesAndTodoListTab({
  program,
  stages,
  activities,
  isLoading,
  onAddActivityForStage,
  onViewActivityDetail,
  onRefresh,
}: ProgramStagesAndTodoListTabProps) {
  const [viewMode, setViewMode] = useState<"timeline" | "todolist">("timeline");
  const [todoFilter, setTodoFilter] = useState<"ALL" | "PENDING" | "IN_PROGRESS" | "DONE">("ALL");

  // Determine effective status for a stage
  const getStageEffectiveStatus = (stage: ProgramStageItem) => {
    const stageActivities = activities.filter((a) => a.stageId === stage.id);
    const hasPendingVerification = stageActivities.some((a) => a.status === "SUBMITTED");
    const hasRevision = stageActivities.some((a) => a.status === "REVISION_REQUESTED");
    const isCompleted = stage.status === "COMPLETED";

    if (isCompleted) return "COMPLETED";
    if (hasRevision) return "REVISION";
    if (hasPendingVerification) return "PENDING_VERIFICATION";
    if (stage.status === "IN_PROGRESS" || stageActivities.length > 0) return "IN_PROGRESS";
    return "PENDING";
  };

  // Build Todo items from stages & activities
  const todoItems = stages.map((st, idx) => {
    const stageActs = activities.filter((a) => a.stageId === st.id);
    const effectiveStatus = getStageEffectiveStatus(st);
    const isDone = effectiveStatus === "COMPLETED";
    const isInProgress = effectiveStatus === "IN_PROGRESS" || effectiveStatus === "PENDING_VERIFICATION";
    const isPending = effectiveStatus === "PENDING";

    return {
      id: st.id,
      stageNumber: idx + 1,
      title: cleanStageTitle(st.title),
      description: st.description,
      timeline: st.targetTimeline || "Jadwal Fleksibel",
      expectedEvidence: st.expectedEvidence,
      kpi: st.suggestedKpi,
      effectiveStatus,
      isDone,
      isInProgress,
      isPending,
      activitiesCount: stageActs.length,
      latestActivity: stageActs[0] || null,
      verificationStatus:
        effectiveStatus === "COMPLETED"
          ? "Terverifikasi"
          : effectiveStatus === "PENDING_VERIFICATION"
          ? "Menunggu Verifikasi"
          : effectiveStatus === "REVISION"
          ? "Perlu Perbaikan"
          : "Belum Mengunggah Bukti",
    };
  });

  const filteredTodos = todoItems.filter((item) => {
    if (todoFilter === "ALL") return true;
    if (todoFilter === "DONE") return item.isDone;
    if (todoFilter === "IN_PROGRESS") return item.isInProgress;
    if (todoFilter === "PENDING") return item.isPending;
    return true;
  });

  const completedStagesCount = todoItems.filter((i) => i.isDone).length;
  const inProgressStagesCount = todoItems.filter((i) => i.isInProgress).length;
  const pendingStagesCount = todoItems.filter((i) => i.isPending).length;

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar & Subview Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDF6FF] text-[#10519B] flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2558]">
              Struktur Pelaksanaan & Rencana Lapangan
            </h3>
            <p className="text-xs text-slate-500">
              {stages.length} tahapan alur kerja sama dengan monitoring progres real-time
            </p>
          </div>
        </div>

        {/* View Switcher: Timeline vs To-Do List */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
          <button
            type="button"
            onClick={() => setViewMode("timeline")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "timeline"
                ? "bg-white text-[#10519B] shadow-2xs font-extrabold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Timeline Tahapan</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("todolist")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "todolist"
                ? "bg-white text-[#10519B] shadow-2xs font-extrabold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>To-Do List Tugas</span>
          </button>
        </div>
      </div>

      {/* 2. Ringkasan Status Tahapan (3 Kartu Ringkas) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tahapan Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums">
            {completedStagesCount} / {stages.length}
          </div>
          <p className="text-[11px] text-slate-400">Verifikasi perusahaan lengkap</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sedang Berjalan / Verifikasi</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-700 tabular-nums">
            {inProgressStagesCount}
          </div>
          <p className="text-[11px] text-slate-400">Tahap eksekusi & peninjauan dokumen</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Belum Dimulai</span>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-700 tabular-nums">
            {pendingStagesCount}
          </div>
          <p className="text-[11px] text-slate-400">Menunggu jadwal tahapan berikutnya</p>
        </div>
      </div>

      {/* 3. MODE A: TIMELINE TAHAPAN PROGRAM */}
      {viewMode === "timeline" && (
        <div className="space-y-4">
          {stages.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 p-8 space-y-3">
              <Layers className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-700 text-sm">Belum Ada Tahapan Ditetapkan</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tahapan program akan tersusun otomatis berdasarkan kesepakatan rencana kerja pada proposal dan kontrak MoU.
              </p>
            </div>
          ) : (
            <div className="space-y-4 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-slate-200 before:hidden sm:before:block">
              {stages.map((st, idx) => {
                const effectiveStatus = getStageEffectiveStatus(st);
                const stageActs = activities.filter((a) => a.stageId === st.id);

                return (
                  <div
                    key={st.id}
                    className="relative sm:pl-12 space-y-3 group"
                  >
                    {/* Marker Bulat Timeline */}
                    <div
                      className={`hidden sm:flex absolute left-2 top-5 -translate-x-1/2 w-6 h-6 rounded-full items-center justify-center text-xs font-bold shadow-xs z-10 ${
                        effectiveStatus === "COMPLETED"
                          ? "bg-emerald-600 text-white"
                          : effectiveStatus === "PENDING_VERIFICATION"
                          ? "bg-amber-500 text-white"
                          : effectiveStatus === "REVISION"
                          ? "bg-rose-600 text-white"
                          : effectiveStatus === "IN_PROGRESS"
                          ? "bg-[#10519B] text-white"
                          : "bg-white border-2 border-slate-300 text-slate-500"
                      }`}
                    >
                      {effectiveStatus === "COMPLETED" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </div>

                    {/* Card Tahapan */}
                    <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#10519B]/40 transition-all space-y-4">
                      {/* Baris Atas: Indeks, Judul & Status Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-[#10519B] bg-[#EDF6FF] px-2.5 py-0.5 rounded-full">
                              Tahap #{idx + 1}
                            </span>
                            {st.targetTimeline && (
                              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>{st.targetTimeline}</span>
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-[#0A2558]">
                            {cleanStageTitle(st.title)}
                          </h4>
                        </div>

                        {/* Status Badge */}
                        <div className="shrink-0 self-start sm:self-auto">
                          {effectiveStatus === "COMPLETED" ? (
                            <Badge variant="emerald" size="sm" hasDot>
                              Selesai
                            </Badge>
                          ) : effectiveStatus === "PENDING_VERIFICATION" ? (
                            <Badge variant="amber" size="sm" hasDot>
                              Menunggu Verifikasi
                            </Badge>
                          ) : effectiveStatus === "REVISION" ? (
                            <Badge variant="rose" size="sm" hasDot>
                              Perlu Perbaikan
                            </Badge>
                          ) : effectiveStatus === "IN_PROGRESS" ? (
                            <Badge variant="blue" size="sm" hasDot>
                              Sedang Berjalan
                            </Badge>
                          ) : (
                            <Badge variant="slate" size="sm">
                              Belum Dimulai
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Deskripsi Pekerjaan */}
                      {st.description && (
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                          {st.description}
                        </p>
                      )}

                      {/* Indikator Prasyarat Bukti & KPI */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                        {st.expectedEvidence && (
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <FileText className="w-3 h-3 text-[#10519B]" />
                              <span>Dokumen / Bukti Wajib:</span>
                            </span>
                            <p className="text-slate-700 font-medium">
                              {st.expectedEvidence}
                            </p>
                          </div>
                        )}
                        {st.suggestedKpi && (
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <TrendingUp className="w-3 h-3 text-emerald-600" />
                              <span>Target KPI:</span>
                            </span>
                            <p className="text-slate-700 font-medium">
                              {st.suggestedKpi}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Riwayat Bukti Lapangan yang Terhubung */}
                      {stageActs.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Laporan Bukti Pelaksanaan ({stageActs.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {stageActs.map((act) => (
                              <div
                                key={act.id}
                                onClick={() => onViewActivityDetail(act)}
                                className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition cursor-pointer flex items-center justify-between gap-2 shadow-2xs"
                              >
                                <div className="min-w-0">
                                  <h5 className="text-xs font-bold text-[#0A2558] truncate">
                                    {act.title}
                                  </h5>
                                  <span className="text-[10px] text-slate-500">
                                    {formatDate(act.activityDate)}
                                  </span>
                                </div>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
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
                                    ? "Revisi"
                                    : "Menunggu"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Aksi Mitra: Tambah Laporan / Bukti Lapangan */}
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onAddActivityForStage(st.id)}
                          className="text-xs font-semibold text-[#10519B] border-[#DBEAFE] hover:bg-[#EDF6FF] rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Unggah Bukti Tahapan Ini</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. MODE B: TO-DO LIST MANAJEMEN TUGAS */}
      {viewMode === "todolist" && (
        <div className="space-y-4">
          {/* Status Filter Tab Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {[
              { key: "ALL", label: `Semua Tugas (${todoItems.length})` },
              { key: "PENDING", label: `Harus Dilakukan (${pendingStagesCount})` },
              { key: "IN_PROGRESS", label: `Sedang Dikerjakan (${inProgressStagesCount})` },
              { key: "DONE", label: `Telah Selesai (${completedStagesCount})` },
            ].map((tab) => {
              const isSelected = todoFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTodoFilter(tab.key as any)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer text-xs ${
                    isSelected
                      ? "bg-[#10519B] text-white shadow-2xs"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* List of To-Dos */}
          {filteredTodos.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 p-8 space-y-2">
              <CheckSquare className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-700 text-sm">Tidak Ada Tugas Pada Kategori Ini</h4>
              <p className="text-xs text-slate-400">Pilih filter lainnya untuk melihat daftar tugas pelaksanaan program.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#10519B]/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#10519B] bg-[#EDF6FF] px-2.5 py-0.5 rounded-full">
                        Tugas #{todo.stageNumber}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Tenggat: {todo.timeline}</span>
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          todo.isDone
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : todo.effectiveStatus === "PENDING_VERIFICATION"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {todo.verificationStatus}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-[#0A2558]">
                      {todo.title}
                    </h4>

                    {todo.description && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {todo.description}
                      </p>
                    )}

                    {todo.expectedEvidence && (
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <span className="font-semibold text-slate-700">Bukti yang disiapkan:</span>
                        <span className="truncate">{todo.expectedEvidence}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => onAddActivityForStage(todo.id)}
                      className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{todo.activitiesCount > 0 ? "Unggah Bukti Tambahan" : "Unggah Bukti Pelaksanaan"}</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
