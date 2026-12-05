"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Mail,
  Copy,
  Check,
  RotateCw,
  XCircle,
  MoreVertical,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Info,
  Search,
  ExternalLink,
  UserX,
  UserCheck,
  MailCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { CompanyProfile, CompanyMember, TeamInvitation } from "../types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { FilledKpiIcon } from "../../common/FilledKpiIcons";

interface TeamManagementViewProps {
  company: CompanyProfile | null;
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  invitations: TeamInvitation[];
  isLoadingInvitations: boolean;
  onRefreshCompany: () => Promise<void> | void;
  onRefreshInvitations: () => Promise<void> | void;
  onOpenInviteModal: () => void;
}

// Helpers format tanggal Indonesia
function formatDateIndo(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatDateTimeIndo(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

// Format role ke label Bahasa Indonesia
function getRoleLabel(role: string): string {
  switch (role) {
    case "MANAGEMENT":
      return "Management";
    case "CSR_ADMIN":
      return "CSR Admin";
    default:
      return role;
  }
}

export function TeamManagementView({
  company,
  currentUser,
  invitations,
  isLoadingInvitations,
  onRefreshCompany,
  onRefreshInvitations,
  onOpenInviteModal,
}: TeamManagementViewProps) {
  const isManagement = currentUser.role === "MANAGEMENT";

  // State pencarian & filter anggota
  const [memberSearch, setMemberSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");

  // State interaksi
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);
  const [activeMenuMemberId, setActiveMenuMemberId] = useState<string | null>(null);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);

  // Modal states
  const [detailMember, setDetailMember] = useState<CompanyMember | null>(null);
  const [roleChangeMember, setRoleChangeMember] = useState<CompanyMember | null>(null);
  const [statusToggleMember, setStatusToggleMember] = useState<CompanyMember | null>(null);
  const [invitationToCancel, setInvitationToCancel] = useState<TeamInvitation | null>(null);
  const [invitationToResend, setInvitationToResend] = useState<TeamInvitation | null>(null);
  const [resendSuccessData, setResendSuccessData] = useState<{ email: string; token: string } | null>(null);

  // Loading action states
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  // Anggota organisasi
  const members = useMemo(() => {
    return Array.isArray(company?.members) ? company.members : [];
  }, [company?.members]);

  // Hitung jumlah akun Management yang berstatus ACTIVE
  const activeManagementCount = useMemo(() => {
    return members.filter((m) => m.role === "MANAGEMENT" && m.status === "ACTIVE").length;
  }, [members]);

  // Filter anggota berdasarkan search & filter role
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchSearch =
        m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.email.toLowerCase().includes(memberSearch.toLowerCase());
      const matchRole = roleFilter === "ALL" || m.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [members, memberSearch, roleFilter]);

  // 1. Undangan Menunggu Konfirmasi (HANYA status PENDING dan belum kedaluwarsa)
  const pendingInvitations = useMemo(() => {
    const now = new Date();
    return (invitations || []).filter((inv) => {
      const isExpired = new Date(inv.expiresAt) <= now;
      return inv.status === "PENDING" && !isExpired;
    });
  }, [invitations]);

  // 2. Riwayat Undangan (ACCEPTED, CANCELLED, REJECTED, atau PENDING tapi kedaluwarsa)
  const historyInvitations = useMemo(() => {
    const now = new Date();
    return (invitations || []).filter((inv) => {
      const isExpired = new Date(inv.expiresAt) <= now;
      return inv.status !== "PENDING" || isExpired;
    });
  }, [invitations]);

  // Salin token undangan
  const handleCopyToken = (token: string, id: string) => {
    navigator.clipboard.writeText(token);
    setCopiedTokenId(id);
    setTimeout(() => setCopiedTokenId(null), 2000);
  };

  // Handler: Ubah Role Anggota
  const handleExecuteChangeRole = async () => {
    if (!roleChangeMember) return;
    setIsSubmittingAction(true);
    setActionErrorMessage(null);

    const newRole = roleChangeMember.role === "MANAGEMENT" ? "CSR_ADMIN" : "MANAGEMENT";

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`/api/companies/current/members/${roleChangeMember.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengubah role anggota");
      }

      await onRefreshCompany();
      setRoleChangeMember(null);
    } catch (err: any) {
      setActionErrorMessage(err.message || "Terjadi kesalahan saat mengubah role");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Handler: Nonaktifkan / Aktifkan Kembali Akses Anggota
  const handleExecuteToggleStatus = async () => {
    if (!statusToggleMember) return;
    setIsSubmittingAction(true);
    setActionErrorMessage(null);

    const newStatus = statusToggleMember.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`/api/companies/current/members/${statusToggleMember.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memperbarui status akses anggota");
      }

      await onRefreshCompany();
      setStatusToggleMember(null);
    } catch (err: any) {
      setActionErrorMessage(err.message || "Terjadi kesalahan saat memperbarui status akses");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Handler: Batalkan Undangan
  const handleExecuteCancelInvitation = async () => {
    if (!invitationToCancel) return;
    setIsSubmittingAction(true);
    setActionErrorMessage(null);

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`/api/invitations/${invitationToCancel.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal membatalkan undangan");
      }

      await onRefreshInvitations();
      setInvitationToCancel(null);
    } catch (err: any) {
      setActionErrorMessage(err.message || "Terjadi kesalahan saat membatalkan undangan");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Handler: Kirim Ulang Undangan (Perbarui masa berlaku & token)
  const handleExecuteResendInvitation = async () => {
    if (!invitationToResend) return;
    setIsSubmittingAction(true);
    setActionErrorMessage(null);

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`/api/invitations/${invitationToResend.id}/resend`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengirim ulang undangan");
      }

      await onRefreshInvitations();
      setResendSuccessData({
        email: invitationToResend.email,
        token: json.data?.token || "",
      });
      setInvitationToResend(null);
    } catch (err: any) {
      setActionErrorMessage(err.message || "Terjadi kesalahan saat mengirim ulang undangan");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* ============================================================ */}
      {/* 1. HEADER HALAMAN */}
      {/* ============================================================ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Anggota Tim & Akses
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Kelola anggota organisasi, hak akses peran (Role-Based Access Control), dan undangan tim internal.
          </p>
        </div>

        {/* Primary Action Button */}
        {isManagement ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onOpenInviteModal}
            leftIcon={<UserPlus className="w-4 h-4" />}
            className="shrink-0 bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] hover:opacity-95 text-white font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Undang Anggota Baru
          </Button>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-[#F9F9FB] px-3.5 py-2 rounded-xl border border-[#D9E8F9]">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Mode Lihat Anggota (Hak administratif dikelola oleh Management)</span>
          </div>
        )}
      </div>

      {/* 4 KPI Cards (Standar Palet Biru Korporat) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* KPI 1: Total Anggota */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Total Anggota</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Users} className="w-4 h-4 text-sky-200" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {members.length}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Akun terdaftar di organisasi
            </p>
          </div>
        </div>

        {/* KPI 2: Peran Management */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Peran Management</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={ShieldCheck} className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {members.filter((m) => m.role === "MANAGEMENT").length}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Hak administratif penuh
            </p>
          </div>
        </div>

        {/* KPI 3: Peran CSR Admin */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Peran CSR Admin</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Shield} className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {members.filter((m) => m.role === "CSR_ADMIN").length}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Operasional program & mitra
            </p>
          </div>
        </div>

        {/* KPI 4: Undangan Menunggu */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-3 cursor-default">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-50/95">Undangan Menunggu</span>
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <FilledKpiIcon icon={Clock} className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-[28px] font-black text-white tabular-nums tracking-tight leading-none drop-shadow-2xs">
              {pendingInvitations.length}
            </div>
            <p className="text-xs text-blue-100/90 pt-1 truncate font-medium">
              Menunggu konfirmasi penerima
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. ANGGOTA TIM AKTIF */}
      {/* ============================================================ */}
      <div className="bg-white rounded-2xl border border-[#D9E8F9] shadow-xs">
        {/* Card Header & Filters (Gradasi Biru Korporat Ramping & Elegan) */}
        <div className="px-4 sm:px-5 py-3 sm:py-3.5 rounded-t-2xl bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] text-white shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Subtle watermark background grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="relative z-10 space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Anggota Tim Aktif
              </h2>
              <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30 backdrop-blur-xs">
                {members.length} Pengguna
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-blue-100/90 font-medium">
              Pengguna internal yang memiliki akses ke workspace organisasi ini
            </p>
          </div>

          {/* Quick Search & Role Filter */}
          <div className="relative z-10 flex items-center gap-2">
            <div className="relative min-w-[190px] sm:min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Cari nama atau email..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-transparent text-[#0A2558] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-2xs transition"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl bg-white border border-transparent text-[#0A2558] font-semibold focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer shadow-2xs transition"
            >
              <option value="ALL">Semua Peran</option>
              <option value="MANAGEMENT">Management</option>
              <option value="CSR_ADMIN">CSR Admin</option>
            </select>
          </div>
        </div>

        {/* Member List */}
        <div className="divide-y divide-slate-100">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((member, idx) => {
              const isCurrentUser = member.id === currentUser.id;
              const isLastRow = idx === filteredMembers.length - 1 && filteredMembers.length > 1;
              const isSoleActiveManagement =
                member.role === "MANAGEMENT" &&
                member.status === "ACTIVE" &&
                activeManagementCount <= 1;

              return (
                <div
                  key={member.id}
                  className="p-4 sm:p-5 last:rounded-b-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F9F9FB]/60 transition-colors"
                >
                  {/* Left: Avatar & Info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200/80 text-[#0A2558] font-black text-sm flex items-center justify-center shrink-0 overflow-hidden">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        member.name.substring(0, 2).toUpperCase()
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#181343] truncate">
                          {member.name}
                        </span>
                        {isCurrentUser && (
                          <span className="text-[10px] font-bold bg-[#F4F4F6] text-[#5F5D6B] px-2 py-0.5 rounded-full border border-[#E5E7EB]">
                            Anda
                          </span>
                        )}
                        {member.status === "INACTIVE" && (
                          <span className="text-[10px] font-bold bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 block truncate">
                        {member.email}
                      </span>
                    </div>
                  </div>

                  {/* Right: Meta & Actions */}
                  <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0 pl-13 md:pl-0">
                    {/* Role Badge */}
                    <div className="shrink-0">
                      {member.role === "MANAGEMENT" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          Management
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                          <Shield className="w-3.5 h-3.5 text-emerald-600" />
                          CSR Admin
                        </span>
                      )}
                    </div>

                    {/* Join Date */}
                    <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Bergabung {formatDateIndo(member.createdAt)}</span>
                    </div>

                    {/* Action Menu Button */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenuMemberId(
                            activeMenuMemberId === member.id ? null : member.id
                          )
                        }
                        className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
                        title="Opsi Anggota"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      {activeMenuMemberId === member.id && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setActiveMenuMemberId(null)}
                          />
                          <div
                            className={`absolute right-0 w-52 bg-white rounded-2xl shadow-xl border border-[#E5E7EB] py-1.5 z-50 divide-y divide-[#F4F4F6] animate-in fade-in-50 zoom-in-95 duration-100 ${
                              isLastRow ? "bottom-full mb-1.5" : "top-full mt-1.5"
                            }`}
                          >
                            {/* Option 1: Lihat Detail */}
                            <div className="py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuMemberId(null);
                                  setDetailMember(member);
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#181343] hover:bg-[#F9F9FB] flex items-center gap-2 cursor-pointer"
                              >
                                <Info className="w-3.5 h-3.5 text-slate-500" />
                                <span>Lihat Detail Pengguna</span>
                              </button>
                            </div>

                            {/* Option 2 & 3: Management Actions */}
                            {isManagement && (
                              <div className="py-1">
                                {/* Change Role */}
                                <button
                                  type="button"
                                  disabled={isSoleActiveManagement}
                                  onClick={() => {
                                    setActiveMenuMemberId(null);
                                    setRoleChangeMember(member);
                                  }}
                                  className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2 ${
                                    isSoleActiveManagement
                                      ? "opacity-40 cursor-not-allowed text-slate-400"
                                      : "text-[#181343] hover:bg-[#F9F9FB] cursor-pointer"
                                  }`}
                                  title={
                                    isSoleActiveManagement
                                      ? "Satu-satunya akun Management yang aktif"
                                      : undefined
                                  }
                                >
                                  <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>
                                    Ubah ke {member.role === "MANAGEMENT" ? "CSR Admin" : "Management"}
                                  </span>
                                </button>

                                {/* Toggle Active / Inactive Status */}
                                <button
                                  type="button"
                                  disabled={isCurrentUser || isSoleActiveManagement}
                                  onClick={() => {
                                    setActiveMenuMemberId(null);
                                    setStatusToggleMember(member);
                                  }}
                                  className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2 ${
                                    isCurrentUser || isSoleActiveManagement
                                      ? "opacity-40 cursor-not-allowed text-slate-400"
                                      : member.status === "ACTIVE"
                                      ? "text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      : "text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                  }`}
                                  title={
                                    isCurrentUser
                                      ? "Tidak dapat menonaktifkan akun sendiri"
                                      : isSoleActiveManagement
                                      ? "Satu-satunya akun Management yang aktif"
                                      : undefined
                                  }
                                >
                                  {member.status === "ACTIVE" ? (
                                    <>
                                      <UserX className="w-3.5 h-3.5 text-rose-500" />
                                      <span>Nonaktifkan Akses</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Aktifkan Kembali</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              {memberSearch || roleFilter !== "ALL"
                ? "Tidak ada anggota tim yang cocok dengan kriteria pencarian."
                : "Belum ada anggota tim internal yang terdaftar."}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. UNDANGAN MENUNGGU KONFIRMASI (PENDING ONLY) */}
      {/* ============================================================ */}
      {isManagement && (
        <div className="bg-white rounded-2xl border border-[#D9E8F9] shadow-xs overflow-hidden">
          {/* Card Header (Kompak & Ramping) */}
          <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0A2558]">
                  Undangan Menunggu Konfirmasi
                </h3>
                <span
                  className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    pendingInvitations.length > 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-[#F4F4F6] text-slate-500"
                  }`}
                >
                  {pendingInvitations.length}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Undangan aktif yang telah dikirimkan dan menunggu konfirmasi login penerima
              </p>
            </div>
          </div>

          {/* Body Content */}
          {isLoadingInvitations ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Memuat data undangan tim...
            </div>
          ) : pendingInvitations.length === 0 ? (
            /* Empty State sesuai instruksi user */
            <div className="p-8 sm:p-10 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50/60 border border-blue-200/60 text-[#1067A9] flex items-center justify-center mx-auto">
                <MailCheck className="w-6 h-6 text-[#1067A9]" />
              </div>
              <h4 className="text-sm font-bold text-[#0A2558]">
                Tidak ada undangan yang menunggu konfirmasi.
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Seluruh undangan yang terkirim telah diterima oleh rekan tim atau telah diproses sebelumnya.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F4F4F6]">
              {pendingInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:bg-[#F9F9FB]/60 transition-colors"
                >
                  {/* Left: Email, Status & Role */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-sm text-[#0A2558]">
                        {inv.email}
                      </span>
                      {/* Status Badge Bahasa Indonesia */}
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Menunggu Konfirmasi
                      </span>
                      {/* Role Badge */}
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {getRoleLabel(inv.role)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>Berlaku s/d: {formatDateTimeIndo(inv.expiresAt)}</span>
                    </div>
                  </div>

                  {/* Right: Actions (Salin Token, Kirim Ulang, Batalkan) */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {/* Salin Token */}
                    <button
                      type="button"
                      onClick={() => handleCopyToken(inv.token, inv.id)}
                      className="px-2.5 py-1.5 rounded-xl border border-[#D9E8F9] bg-[#F8FAFD] hover:bg-white text-[#0A2558] font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-xs shadow-2xs"
                      title="Salin Token Undangan"
                    >
                      {copiedTokenId === inv.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#1067A9]" />
                          <span className="text-[#1067A9] font-bold">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Salin Token</span>
                        </>
                      )}
                    </button>

                    {/* Kirim Ulang */}
                    <button
                      type="button"
                      onClick={() => setInvitationToResend(inv)}
                      className="px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-[#1067A9] font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-xs shadow-2xs"
                      title="Perbarui token dan masa berlaku"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Kirim Ulang</span>
                    </button>

                    {/* Batalkan */}
                    <button
                      type="button"
                      onClick={() => setInvitationToCancel(inv)}
                      className="px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-xs shadow-2xs"
                      title="Batalkan Undangan"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Batalkan</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. RIWAYAT UNDANGAN (ACCEPTED / CANCELLED / EXPIRED) */}
      {/* ============================================================ */}
      {isManagement && historyInvitations.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#D9E8F9] shadow-xs overflow-hidden">
          {/* Collapsible Header (Gradasi Biru Sleek & Kompak) */}
          <div
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="px-4 sm:px-5 py-3 sm:py-3.5 bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] text-white shadow-xs relative overflow-hidden flex items-center justify-between cursor-pointer hover:brightness-105 transition-all select-none"
          >
            {/* Subtle watermark background grid */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-[0.08]"
              style={{
                backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative z-10 space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                  Riwayat Undangan
                </h3>
                <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30 backdrop-blur-xs">
                  {historyInvitations.length} Catatan
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-blue-100/90 font-medium">
                Catatan undangan yang telah diterima, kedaluwarsa, atau dibatalkan sebelumnya
              </p>
            </div>

            <button
              type="button"
              className="relative z-10 p-1 rounded-lg text-white/80 hover:text-white transition-colors"
            >
              {isHistoryExpanded ? (
                <ChevronUp className="w-5 h-5 text-white" />
              ) : (
                <ChevronDown className="w-5 h-5 text-white" />
              )}
            </button>
          </div>

          {/* Expanded List */}
          {isHistoryExpanded && (
            <div className="border-t border-slate-100 divide-y divide-[#F4F4F6]">
              {historyInvitations.map((inv) => {
                const now = new Date();
                const isExpired =
                  inv.status === "EXPIRED" ||
                  (inv.status === "PENDING" && new Date(inv.expiresAt) <= now);

                let statusLabel = "Diterima";
                let badgeClass = "bg-emerald-50 text-[#059669] border-emerald-200";

                if (inv.status === "ACCEPTED") {
                  statusLabel = "Diterima";
                  badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
                } else if (inv.status === "CANCELLED") {
                  statusLabel = "Dibatalkan";
                  badgeClass = "bg-slate-100 text-slate-600 border-slate-200";
                } else if (isExpired) {
                  statusLabel = "Kedaluwarsa";
                  badgeClass = "bg-rose-50 text-rose-700 border-rose-200";
                }

                return (
                  <div
                    key={inv.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-[#0A2558]">
                          {inv.email}
                        </span>
                        {/* Status Label Bahasa Indonesia */}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${badgeClass}`}
                        >
                          {statusLabel}
                        </span>
                        {/* Role */}
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#F9F9FB] text-slate-500 border border-[#E5E7EB]">
                          {getRoleLabel(inv.role)}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500">
                        Dibuat: {formatDateTimeIndo(inv.createdAt)}
                      </div>
                    </div>

                    {/* Resend Option for Cancelled or Expired */}
                    {(inv.status === "CANCELLED" || isExpired) && (
                      <button
                        type="button"
                        onClick={() => setInvitationToResend(inv)}
                        className="px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-[#1067A9] font-medium self-end sm:self-center transition-colors flex items-center gap-1.5 cursor-pointer text-xs shadow-2xs"
                        title="Undang kembali pengguna ini"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>Undang Kembali</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. MODAL: LIHAT DETAIL PENGGUNA */}
      {/* ============================================================ */}
      {detailMember && (
        <Modal
          isOpen={!!detailMember}
          onClose={() => setDetailMember(null)}
          title="Detail Anggota Tim"
          description="Informasi akun pengguna dan kewenangan dalam sistem"
          maxWidth="md"
        >
          <div className="space-y-5 py-2">
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#F9F9FB] border border-[#E5E7EB]">
              <div className="w-12 h-12 rounded-full bg-white border border-[#E5E7EB] text-[#0A2558] font-black text-base flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                {detailMember.avatarUrl ? (
                  <img
                    src={detailMember.avatarUrl}
                    alt={detailMember.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  detailMember.name.substring(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#181343] truncate">
                  {detailMember.name}
                </h4>
                <p className="text-xs text-slate-500 truncate">
                  {detailMember.email}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB] text-[#181343]">
                    {getRoleLabel(detailMember.role)}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      detailMember.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {detailMember.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>
            </div>

            {/* Kewenangan Peran */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#181343] block">
                Cakupan Kewenangan Peran ({getRoleLabel(detailMember.role)}):
              </span>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-[#5F5D6B] space-y-1.5">
                {detailMember.role === "MANAGEMENT" ? (
                  <>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Hak penuh manajerial dan persetujuan portofolio CSR</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Undang, ubah hak akses, dan kelola anggota tim perusahaan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Akses penuh analisis Business Intelligence dan Ringkasan Eksekutif</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span>Operasional harian pelaksanaan program dan verifikasi mitra</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span>Tinjau proposal masuk dan lakukan negosiasi teknis</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span>Pelaporan aktivitas lapangan dan verifikasi pertanggungjawaban</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="text-[11px] text-slate-500 pt-1">
              Terdaftar sejak: {formatDateIndo(detailMember.createdAt)}
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setDetailMember(null)}
                className="w-full"
              >
                Tutup
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* 6. MODAL: UBAH ROLE ANGGOTA */}
      {/* ============================================================ */}
      {roleChangeMember && (
        <Modal
          isOpen={!!roleChangeMember}
          onClose={() => {
            setRoleChangeMember(null);
            setActionErrorMessage(null);
          }}
          title="Ubah Hak Akses Peran"
          description="Sesuaikan tingkat kewenangan akun pengguna di sistem"
          maxWidth="md"
        >
          <div className="space-y-4 py-2">
            {actionErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{actionErrorMessage}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#F9F9FB] border border-[#E5E7EB] space-y-1">
              <span className="text-xs text-slate-500 block">Pengguna:</span>
              <p className="text-sm font-bold text-[#181343]">
                {roleChangeMember.name}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({roleChangeMember.email})
                </span>
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#181343]">
                <span>Role Saat Ini:</span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-700">
                  {getRoleLabel(roleChangeMember.role)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-[#181343]">
                <span>Role Baru:</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-700 text-white font-extrabold">
                  {roleChangeMember.role === "MANAGEMENT" ? "CSR Admin" : "Management"}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {roleChangeMember.role === "MANAGEMENT"
                ? "Peran akan dialihkan menjadi CSR Admin. Pengguna tidak akan memiliki akses administratif untuk mengundang anggota lain atau mengubah role organisasi."
                : "Peran akan dialihkan menjadi Management. Pengguna akan memperoleh hak manajerial penuh termasuk persetujuan portofolio CSR dan pengelolaan anggota tim."}
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setRoleChangeMember(null);
                  setActionErrorMessage(null);
                }}
                disabled={isSubmittingAction}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleExecuteChangeRole}
                isLoading={isSubmittingAction}
              >
                Simpan Perubahan Role
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* 7. MODAL: NONAKTIFKAN / AKTIFKAN STATUS ANGGOTA */}
      {/* ============================================================ */}
      {statusToggleMember && (
        <Modal
          isOpen={!!statusToggleMember}
          onClose={() => {
            setStatusToggleMember(null);
            setActionErrorMessage(null);
          }}
          title={
            statusToggleMember.status === "ACTIVE"
              ? "Nonaktifkan Akses Anggota"
              : "Aktifkan Kembali Akses"
          }
          description="Konfirmasi perubahan status akses pengguna"
          maxWidth="md"
        >
          <div className="space-y-4 py-2">
            {actionErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{actionErrorMessage}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#F9F9FB] border border-[#E5E7EB] space-y-1">
              <span className="text-xs text-slate-500 block">Pengguna:</span>
              <p className="text-sm font-bold text-[#181343]">
                {statusToggleMember.name}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({statusToggleMember.email})
                </span>
              </p>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {statusToggleMember.status === "ACTIVE"
                ? "Apakah Anda yakin ingin menonaktifkan akun anggota ini? Pengguna tidak akan dapat login atau mengakses data workspace CSR hingga statusnya diaktifkan kembali."
                : "Apakah Anda yakin ingin memulihkan status akses akun ini? Pengguna akan dapat kembali login dan mengakses workspace CSR organisasi."}
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setStatusToggleMember(null);
                  setActionErrorMessage(null);
                }}
                disabled={isSubmittingAction}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant={statusToggleMember.status === "ACTIVE" ? "danger" : "primary"}
                size="md"
                onClick={handleExecuteToggleStatus}
                isLoading={isSubmittingAction}
              >
                {statusToggleMember.status === "ACTIVE"
                  ? "Ya, Nonaktifkan Akses"
                  : "Ya, Aktifkan Kembali"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* 8. MODAL: BATALKAN UNDANGAN */}
      {/* ============================================================ */}
      {invitationToCancel && (
        <Modal
          isOpen={!!invitationToCancel}
          onClose={() => {
            setInvitationToCancel(null);
            setActionErrorMessage(null);
          }}
          title="Batalkan Undangan"
          description="Hentikan masa berlaku undangan tim"
          maxWidth="md"
        >
          <div className="space-y-4 py-2">
            {actionErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{actionErrorMessage}</span>
              </div>
            )}

            <p className="text-xs text-slate-500 leading-relaxed">
              Batalkan undangan untuk email{" "}
              <strong className="text-[#181343]">{invitationToCancel.email}</strong>?
              Tautan dan token undangan ini tidak akan dapat digunakan lagi.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setInvitationToCancel(null);
                  setActionErrorMessage(null);
                }}
                disabled={isSubmittingAction}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="danger"
                size="md"
                onClick={handleExecuteCancelInvitation}
                isLoading={isSubmittingAction}
              >
                Ya, Batalkan Undangan
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* 9. MODAL: KONFIRMASI KIRIM ULANG UNDANGAN */}
      {/* ============================================================ */}
      {invitationToResend && (
        <Modal
          isOpen={!!invitationToResend}
          onClose={() => {
            setInvitationToResend(null);
            setActionErrorMessage(null);
          }}
          title="Kirim Ulang Undangan"
          description="Perbarui token dan perpanjang masa aktif undangan"
          maxWidth="md"
        >
          <div className="space-y-4 py-2">
            {actionErrorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{actionErrorMessage}</span>
              </div>
            )}

            <p className="text-xs text-slate-500 leading-relaxed">
              Perbarui undangan untuk{" "}
              <strong className="text-[#181343]">{invitationToResend.email}</strong>?
              Sistem akan membuat token baru dan memperpanjang masa berlaku hingga 7 hari ke depan.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setInvitationToResend(null);
                  setActionErrorMessage(null);
                }}
                disabled={isSubmittingAction}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleExecuteResendInvitation}
                isLoading={isSubmittingAction}
              >
                Kirim Ulang Sekarang
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* 10. MODAL: SUKSES KIRIM ULANG DENGAN TOKEN BARU */}
      {/* ============================================================ */}
      {resendSuccessData && (
        <Modal
          isOpen={!!resendSuccessData}
          onClose={() => setResendSuccessData(null)}
          title="Undangan Berhasil Diperbarui"
          description="Token baru siap dibagikan kepada calon anggota tim"
          maxWidth="md"
        >
          <div className="space-y-4 text-center py-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#059669] flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#181343]">
                Undangan untuk {resendSuccessData.email} Aktif Kembali
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Masa berlaku telah diperpanjang 7 hari ke depan.
              </p>
            </div>

            <div className="p-3 bg-[#F9F9FB] border border-[#E5E7EB] rounded-xl text-left space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 block">
                Token Undangan Baru:
              </span>
              <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] text-xs font-mono text-[#181343]">
                <span className="truncate">{resendSuccessData.token}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(resendSuccessData.token);
                    setCopiedTokenId("new-token");
                    setTimeout(() => setCopiedTokenId(null), 2000);
                  }}
                  className="text-slate-400 hover:text-emerald-600 shrink-0 p-1"
                  title="Salin Token"
                >
                  {copiedTokenId === "new-token" ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setResendSuccessData(null)}
              className="w-full"
            >
              Selesai
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

