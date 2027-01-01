"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  RefreshCw,
  Search,
  ShieldAlert,
  Ban,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DISPUTE_ACTION_LABELS,
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_SEVERITY_CONFIG,
  DISPUTE_STATUS_CONFIG,
  DisputeStatus,
  ProgramDisputeItem,
} from "../../disputes/types";
import { formatDate } from "../helpers";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminKpiCard,
  AdminLoadingState,
  AdminModal,
  AdminPaginationBar,
} from "../AdminSharedPrimitives";

interface AdminDisputesResponse {
  items: ProgramDisputeItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    openCount: number;
    investigatingCount: number;
    resolvedCount: number;
    dismissedCount: number;
    criticalCount: number;
    activeCount: number;
  };
}

interface AdminDisputesViewProps {
  onMutated?: () => void;
  onOpenProgramAudit?: (programId: string) => void;
}

export function AdminDisputesView({
  onMutated,
  onOpenProgramAudit,
}: AdminDisputesViewProps) {
  const [data, setData] = useState<AdminDisputesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  // Resolution Modal State
  const [selectedDispute, setSelectedDispute] = useState<ProgramDisputeItem | null>(null);
  const [nextStatus, setNextStatus] = useState<DisputeStatus>("UNDER_INVESTIGATION");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [suspendTarget, setSuspendTarget] = useState(false);
  const [cancelProgram, setCancelProgram] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchDisputes = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir");

      const qs = new URLSearchParams({
        page: String(page),
        limit: "10",
        status: statusFilter,
        severity: severityFilter,
        search,
      });

      const res = await fetch(`/api/admin/disputes?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memuat laporan sengketa");
      }
      setData(json.data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan memuat data");
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter, severityFilter, search]);

  useEffect(() => {
    fetchDisputes();
  }, [fetchDisputes]);

  const openResolveModal = (item: ProgramDisputeItem) => {
    setSelectedDispute(item);
    setNextStatus(item.status === "OPEN" ? "UNDER_INVESTIGATION" : item.status);
    setResolutionNotes(item.adminResolutionNotes || "");
    setSuspendTarget(false);
    setCancelProgram(false);
    setModalError(null);
  };

  const handleSaveResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute) return;
    setModalError(null);

    if (resolutionNotes.trim().length < 5) {
      setModalError("Catatan tindak lanjut minimal 5 karakter.");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir");

      const res = await fetch(`/api/admin/disputes/${selectedDispute.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: nextStatus,
          adminResolutionNotes: resolutionNotes.trim(),
          suspendTarget,
          cancelProgram,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal menyimpan tindak lanjut laporan");
      }

      setSelectedDispute(null);
      await fetchDisputes();
      onMutated?.();
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Terjadi kesalahan sistem");
    } finally {
      setIsSaving(false);
    }
  };

  const summary = data?.summary || {
    openCount: 0,
    investigatingCount: 0,
    resolvedCount: 0,
    dismissedCount: 0,
    criticalCount: 0,
    activeCount: 0,
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminKpiCard
          label="Laporan Masuk (Open)"
          value={summary.openCount}
          subtitle="Menunggu peninjauan awal"
          icon={Flag}
          iconColor="amber"
        />
        <AdminKpiCard
          label="Dalam Investigasi"
          value={summary.investigatingCount}
          subtitle="Sedang dalam proses mediasi"
          icon={Clock}
          iconColor="blue"
        />
        <AdminKpiCard
          label="Prioritas Kritis"
          value={summary.criticalCount}
          subtitle="Laporan aktif tingkat kritis"
          icon={ShieldAlert}
          iconColor="rose"
        />
        <AdminKpiCard
          label="Selesai Ditindak"
          value={summary.resolvedCount}
          subtitle="Telah diputuskan Super Admin"
          icon={CheckCircle2}
          iconColor="emerald"
        />
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari judul laporan, nama program, perusahaan, atau mitra..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="OPEN">Laporan Masuk</option>
            <option value="UNDER_INVESTIGATION">Dalam Investigasi</option>
            <option value="RESOLVED">Selesai Ditindak</option>
            <option value="DISMISSED">Ditutup / Ditolak</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => {
              setPage(1);
              setSeverityFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Semua Urgensi</option>
            <option value="CRITICAL">Kritis</option>
            <option value="HIGH">Tinggi</option>
            <option value="MEDIUM">Sedang</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchDisputes}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="text-xs rounded-xl cursor-pointer"
          >
            Muat Ulang
          </Button>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <AdminLoadingState message="Memuat daftar laporan sengketa..." />
      ) : errorMsg ? (
        <AdminErrorState message={errorMsg} onRetry={fetchDisputes} />
      ) : !data || data.items.length === 0 ? (
        <AdminEmptyState
          title="Belum ada laporan pelanggaran / sengketa"
          description="Laporan dari perusahaan maupun mitra yang mengalami kendala pencairan atau penyalahgunaan dana akan muncul di sini."
        />
      ) : (
        <div className="space-y-3">
          {data.items.map((item) => {
            const statusCfg = DISPUTE_STATUS_CONFIG[item.status] || {
              label: item.status,
              variant: "slate" as const,
            };
            const sevCfg = DISPUTE_SEVERITY_CONFIG[item.severity] || DISPUTE_SEVERITY_CONFIG.HIGH;
            const reportedName =
              item.reportedSide === "PARTNER"
                ? item.partnerName || "Mitra Pelaksana"
                : item.companyName || "Perusahaan Sponsor";
            const reporterOrgName =
              item.reporterSide === "COMPANY"
                ? item.companyName || "Perusahaan"
                : item.partnerName || "Mitra";

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-[#93C5FD] transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${sevCfg.badgeClass}`}
                      >
                        Urgensi: {sevCfg.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {DISPUTE_CATEGORY_LABELS[item.category] || item.category}
                      </span>
                      <Badge variant={statusCfg.variant} size="sm" hasDot>
                        {statusCfg.label}
                      </Badge>
                    </div>

                    <h4 className="text-sm font-extrabold text-[#0A2558]">{item.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {onOpenProgramAudit && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenProgramAudit(item.programId)}
                        className="text-xs rounded-xl cursor-pointer"
                      >
                        Audit Program
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => openResolveModal(item)}
                      className="bg-[#10519B] hover:bg-[#0D427D] text-white text-xs rounded-xl cursor-pointer"
                    >
                      Tindak Lanjuti
                    </Button>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      Program: <strong className="text-slate-800">{item.programTitle}</strong>
                    </span>
                    <span>
                      Pelapor:{" "}
                      <strong className="text-slate-800">
                        {item.reporterName || "-"} ({reporterOrgName})
                      </strong>
                    </span>
                    <span>
                      Terlapor:{" "}
                      <strong className="text-rose-700">
                        {reportedName} ({item.reportedSide === "PARTNER" ? "Mitra" : "Perusahaan"})
                      </strong>
                    </span>
                    <span>Dilaporkan: {formatDate(item.createdAt)}</span>
                  </div>

                  {item.evidenceUrl && (
                    <a
                      href={item.evidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#10519B] hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Buka Lampiran Bukti
                    </a>
                  )}
                </div>

                {item.adminResolutionNotes && (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs text-[#0A2558]">
                    <span className="font-bold">Catatan Resolusi Super Admin: </span>
                    {item.adminResolutionNotes}
                    {item.actionTaken !== "NONE" && (
                      <span className="block mt-1 font-bold text-rose-700">
                        Tindakan: {DISPUTE_ACTION_LABELS[item.actionTaken]}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <AdminPaginationBar
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Resolution Modal */}
      <AdminModal
        isOpen={!!selectedDispute}
        onClose={() => setSelectedDispute(null)}
        title="Tindak Lanjut Laporan Sengketa"
        subtitle={
          selectedDispute
            ? `Program: ${selectedDispute.programTitle}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {selectedDispute && (
          <form onSubmit={handleSaveResolution} className="space-y-4">
            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <p className="font-bold text-[#0A2558]">{selectedDispute.title}</p>
              <p className="text-slate-600 leading-relaxed">{selectedDispute.description}</p>
              <p className="text-[11px] text-slate-500 pt-1">
                Terlapor:{" "}
                <strong className="text-rose-700">
                  {selectedDispute.reportedSide === "PARTNER"
                    ? selectedDispute.partnerName
                    : selectedDispute.companyName}
                </strong>
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Status Penanganan <span className="text-rose-500">*</span>
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as DisputeStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900"
              >
                <option value="OPEN">OPEN - Laporan Masuk</option>
                <option value="UNDER_INVESTIGATION">UNDER_INVESTIGATION - Sedang Ditinjau / Mediasi</option>
                <option value="RESOLVED">RESOLVED - Selesai &amp; Ditindaklanjuti</option>
                <option value="DISMISSED">DISMISSED - Ditutup / Tidak Terbukti</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Catatan Keputusan / Resolusi Super Admin <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Tuliskan hasil investigasi, instruksi penyelesaian, atau alasan sanksi..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] resize-none"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200/80 space-y-2.5">
              <p className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5 text-rose-600" />
                Tindakan Sanksi Sistem (Opsional)
              </p>

              <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={suspendTarget}
                  onChange={(e) => setSuspendTarget(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span>
                  <strong>Suspend Akun Pihak Terlapor</strong> (mengubah status{" "}
                  {selectedDispute.reportedSide === "PARTNER" ? "Mitra" : "Perusahaan"} menjadi{" "}
                  <code>SUSPENDED</code>)
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cancelProgram}
                  onChange={(e) => setCancelProgram(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span>
                  <strong>Hentikan / Batalkan Program</strong> (mengubah status program menjadi{" "}
                  <code>CANCELLED</code>)
                </span>
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedDispute(null)}
                disabled={isSaving}
                className="rounded-xl cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSaving}
                className="bg-[#10519B] hover:bg-[#0D427D] text-white rounded-xl px-5 text-xs font-bold cursor-pointer"
              >
                {isSaving ? "Menyimpan..." : "Simpan Keputusan"}
              </Button>
            </div>
          </form>
        )}
      </AdminModal>
    </div>
  );
}
