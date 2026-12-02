"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, CheckCircle2, Clock, Eye, Layers, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CsrFocusArea, csrFocusAreaEnum } from "@/db/schema/csr-focus-areas";
import { AdminProgramListItem, PaginatedResult } from "../types";
import {
  FOCUS_AREA_LABELS,
  PROGRAM_STATUS_LABELS,
  formatCompactRupiah,
  formatDate,
  getFocusAreaLabel,
} from "../helpers";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminKpiCard,
  AdminLoadingState,
  AdminPaginationBar,
} from "../AdminSharedPrimitives";

interface AdminProgramsViewProps {
  onOpenProgramAudit: (programId: string) => void;
}

export function AdminProgramsView({ onOpenProgramAudit }: AdminProgramsViewProps) {
  const [data, setData] = useState<PaginatedResult<AdminProgramListItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [focusFilter, setFocusFilter] = useState("ALL");

  const fetchPrograms = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir.");

      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (focusFilter !== "ALL") params.set("focusArea", focusFilter);

      const res = await fetch(`/api/admin/programs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal memuat daftar program CSR");
      }
      setData(json.data);
    } catch (err: any) {
      setError(err.message || "Gagal memuat daftar program CSR");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, focusFilter]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setFocusFilter("ALL");
    setPage(1);
  };

  const programStats = useMemo(() => {
    if (!data) return { total: 0, inProgress: 0, pendingVerif: 0, completed: 0, remainingActivities: 0 };
    return {
      total: data.total,
      inProgress: data.data.filter((p) => p.status === "IN_PROGRESS").length,
      pendingVerif: data.data.reduce((acc, p) => acc + (p.pendingVerificationCount || 0), 0),
      completed: data.data.filter((p) => p.status === "COMPLETED").length,
      remainingActivities: data.data.reduce(
        (acc, p) => acc + Math.max(0, (p.totalActivitiesCount || 0) - (p.completedActivitiesCount || 0)),
        0
      ),
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#D9E8F9] w-full">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-[#0A2558] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Pengawasan Program &amp; Keuangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Pantau realisasi tahapan fisik, penyaluran termin dana, dan nota pengeluaran lintas perusahaan serta mitra dalam mode audit read-only.
          </p>
        </div>
        {data && (
          <div className="px-3.5 py-2 rounded-xl bg-white border border-[#D9E8F9] text-xs font-semibold text-[#0A2558] self-start sm:self-auto shrink-0 shadow-2xs">
            Total {data.total} Program
          </div>
        )}
      </div>

      {/* 4 Standard KPI Cards (Anti AI-Slop & Seragam dengan Management/Mitra) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <AdminKpiCard
          label="Program berjalan"
          value={programStats.inProgress}
          subtitle="Inisiatif dalam pelaksanaan"
          icon={Activity}
          iconColor="emerald"
          valueColor="text-emerald-700"
        />
        <AdminKpiCard
          label="Aktivitas tersisa"
          value={programStats.remainingActivities}
          subtitle="Kegiatan lapangan aktif"
          icon={Layers}
          iconColor="blue"
        />
        <AdminKpiCard
          label="Menunggu verifikasi"
          value={programStats.pendingVerif}
          subtitle="Laporan nota &amp; bukti audit"
          icon={Clock}
          iconColor="amber"
          valueColor={programStats.pendingVerif > 0 ? "text-amber-600" : "text-[#0A2558]"}
        />
        <AdminKpiCard
          label="Program selesai"
          value={programStats.completed}
          subtitle="Program telah rampung"
          icon={CheckCircle2}
          iconColor="purple"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#D9E8F9] p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <label htmlFor="admin-prog-search" className="sr-only">
              Cari program CSR
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="admin-prog-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama program, kota target, perusahaan, atau mitra..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D9E8F9] bg-white text-xs text-[#0A2558] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="admin-prog-focus" className="sr-only">
              Filter bidang fokus program
            </label>
            <select
              id="admin-prog-focus"
              value={focusFilter}
              onChange={(e) => {
                setFocusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9E8F9] bg-white text-xs font-semibold text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
            >
              <option value="ALL">Semua Bidang Fokus</option>
              {csrFocusAreaEnum.map((fa: CsrFocusArea) => (
                <option key={fa} value={fa}>
                  {FOCUS_AREA_LABELS[fa]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="admin-prog-status" className="sr-only">
              Filter status program
            </label>
            <select
              id="admin-prog-status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9E8F9] bg-white text-xs font-semibold text-[#0A2558] focus:outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B]"
            >
              <option value="ALL">Semua Status</option>
              <option value="PLANNED">Persiapan</option>
              <option value="IN_PROGRESS">Berjalan</option>
              <option value="COMPLETED">Selesai</option>
              <option value="ON_HOLD">Ditunda</option>
              <option value="CANCELLED">Dibatalkan</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <AdminLoadingState message="Memuat daftar program CSR lintas organisasi..." />
      ) : error ? (
        <AdminErrorState message={error} onRetry={fetchPrograms} />
      ) : !data || data.data.length === 0 ? (
        <AdminEmptyState
          title="Tidak Ada Program Ditemukan"
          description={
            search || statusFilter !== "ALL" || focusFilter !== "ALL"
              ? "Tidak ada program yang sesuai dengan kriteria filter Anda."
              : "Belum ada program pelaksanaan CSR yang terbentuk di platform."
          }
          actionLabel={
            search || statusFilter !== "ALL" || focusFilter !== "ALL"
              ? "Reset Filter"
              : undefined
          }
          onAction={handleResetFilters}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-2xl border border-[#D9E8F9] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#A8CEF6] bg-[#BFE0FC] text-[11px] font-bold uppercase tracking-wider text-[#0A2558]">
                  <th className="py-3.5 px-5 text-center">Program &amp; Pihak Terlibat</th>
                  <th className="py-3.5 px-4 text-center">Progres Aktivitas</th>
                  <th className="py-3.5 px-4 text-center">Pagu &amp; Pencairan</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-5 text-center">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E8F9]/60 text-xs">
                {data.data.map((prog) => {
                  const st = PROGRAM_STATUS_LABELS[prog.status] || {
                    label: prog.status,
                    variant: "slate" as const,
                  };
                  return (
                    <tr key={prog.id} className="hover:bg-[#F8FAFD] transition-colors">
                      <td className="py-4 px-5 max-w-[300px]">
                        <span className="font-bold text-[#0A2558] block truncate">
                          {prog.title}
                        </span>
                        <span className="text-[11px] text-slate-600 block truncate mt-0.5">
                          {prog.companyName || "-"} &amp; {prog.partnerName || "-"}
                        </span>
                        <span className="text-[11px] text-slate-600 block truncate">
                          {getFocusAreaLabel(prog.focusArea)} | {prog.targetCity || "Nasional"}
                        </span>
                      </td>
                      <td className="py-4 px-4 w-48">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-700">
                            {prog.completedActivitiesCount}/{prog.totalActivitiesCount} tahap
                          </span>
                          <span className="font-bold text-[#0A2558]">
                            {prog.activityProgressPercent}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-700"
                            style={{ width: `${Math.min(100, prog.activityProgressPercent)}%` }}
                          />
                        </div>
                        {prog.pendingVerificationCount > 0 && (
                          <span className="text-[10px] font-semibold text-amber-800 block mt-1">
                            {prog.pendingVerificationCount} bukti menunggu verifikasi
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-700 space-y-0.5">
                        <div className="font-bold text-[#0A2558]">
                          Pagu: {formatCompactRupiah(prog.budget)}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          Cair: {formatCompactRupiah(prog.disbursedAmount)} | Nota sah:{" "}
                          {formatCompactRupiah(prog.verifiedExpensesAmount)}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={st.variant} size="sm" hasDot>
                          {st.label}
                        </Badge>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenProgramAudit(prog.id)}
                          className="px-3 py-1.5 rounded-lg border border-[#D9E8F9] bg-white hover:bg-[#F0F6FE] text-xs font-semibold text-[#0A2558] inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B]"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>Audit Program</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Cards */}
          <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.data.map((prog) => {
              const st = PROGRAM_STATUS_LABELS[prog.status] || {
                label: prog.status,
                variant: "slate" as const,
              };
              return (
                <div
                  key={prog.id}
                  className="bg-white rounded-2xl border border-[#D9E8F9] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#0A2558] line-clamp-2">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {prog.companyName || "-"} &amp; {prog.partnerName || "-"}
                      </p>
                    </div>
                    <Badge variant={st.variant} size="sm" hasDot>
                      {st.label}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">
                        Tahapan ({prog.completedActivitiesCount}/{prog.totalActivitiesCount})
                      </span>
                      <span className="font-bold text-[#0A2558]">
                        {prog.activityProgressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-700"
                        style={{ width: `${Math.min(100, prog.activityProgressPercent)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 pt-2 border-t border-slate-100 space-y-0.5">
                    <div>
                      Pagu: <strong className="text-[#0A2558]">{formatCompactRupiah(prog.budget)}</strong>
                    </div>
                    <div className="text-slate-600">
                      Termin: {formatCompactRupiah(prog.disbursedAmount)} | Nota sah:{" "}
                      {formatCompactRupiah(prog.verifiedExpensesAmount)} |{" "}
                      {formatDate(prog.updatedAt)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProgramAudit(prog.id)}
                    className="w-full px-3 py-2 rounded-xl bg-[#10519B] hover:bg-[#0D427D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B]"
                  >
                    <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Detail Audit</span>
                  </button>
                </div>
              );
            })}
          </div>

          <AdminPaginationBar
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

