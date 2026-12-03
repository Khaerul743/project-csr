"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  UserPlus,
  Edit,
  Sparkles,
  Clock,
  Coins,
  CheckCircle2,
  Share2,
  Check,
  ChevronDown,
  Mail,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OpportunityItem, OpportunityInvitationItem } from "../types";
import { FOCUS_THEMES } from "../partners/PartnerCurationView";
import {
  FOCUS_AREA_CONFIG,
  STATUS_CONFIG,
  formatRupiah,
  formatDate,
} from "../helpers";
import { ALL_17_SDGS, getProgramSdgs } from "@/components/dashboard/analytics/helpers";
import { SdgGoal } from "@/components/dashboard/analytics/types";

export interface OpportunityDetailPageViewProps {
  opportunity: OpportunityItem;
  isManagement?: boolean;
  onBack: () => void;
  onEdit?: (opportunity: OpportunityItem) => void;
  onInvitePartner?: (opportunity: OpportunityItem) => void;
}

function OpportunityPartnerAvatar({
  logoUrl,
  name,
}: {
  logoUrl?: string | null;
  name: string;
}) {
  const [hasError, setHasError] = useState(false);
  const initials = useMemo(() => {
    const clean = (name || "MP").trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }, [name]);

  if (logoUrl && !hasError) {
    return (
      <div className="w-8 h-8 rounded-lg bg-slate-100 border border-[#E8E8EA] shrink-0 overflow-hidden">
        <img
          src={logoUrl}
          alt={`Logo ${name}`}
          width={32}
          height={32}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200/80 text-[#0E60A1] flex items-center justify-center text-[11px] font-bold shrink-0">
      {initials}
    </div>
  );
}

export function OpportunityDetailPageView({
  opportunity,
  isManagement = false,
  onBack,
  onEdit,
  onInvitePartner,
}: OpportunityDetailPageViewProps) {
  const [invitations, setInvitations] = useState<OpportunityInvitationItem[]>([]);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [hasImgError, setHasImgError] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [expandedInviteIds, setExpandedInviteIds] = useState<Set<string>>(new Set());

  const toggleExpandInvite = (id: string) => {
    setExpandedInviteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Fetch partner invitations for this opportunity
  useEffect(() => {
    if (opportunity) {
      setHasImgError(false);
      const fetchInvitations = async () => {
        setIsLoadingInvites(true);
        try {
          const token = localStorage.getItem("accessToken");
          const res = await fetch(`/api/opportunities/${opportunity.id}/invite`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const json = await res.json();
            setInvitations(json.data || []);
          }
        } catch {
          // silently handle
        } finally {
          setIsLoadingInvites(false);
        }
      };

      fetchInvitations();
    }
  }, [opportunity]);

  // Compute SDGs and ESG pillars
  const sdgs = useMemo(() => {
    if (!opportunity) return [];
    const ids = getProgramSdgs({
      id: opportunity.id,
      title: opportunity.title,
      description: opportunity.description,
      focusArea: opportunity.focusArea,
      status: "PLANNED",
      budget: opportunity.estimatedBudget || "0",
    });
    return ids
      .map((id) => ALL_17_SDGS.find((s) => s.id === id))
      .filter((s): s is SdgGoal => !!s);
  }, [opportunity]);

  const mappedEsgPillars = useMemo(() => {
    const pillars = {
      E: [] as SdgGoal[],
      S: [] as SdgGoal[],
      G: [] as SdgGoal[],
    };
    sdgs.forEach((goal) => {
      goal.esgPillars.forEach((p: string) => {
        if (p === "E" && !pillars.E.some((x) => x.id === goal.id)) pillars.E.push(goal);
        if (p === "S" && !pillars.S.some((x) => x.id === goal.id)) pillars.S.push(goal);
        if (p === "G" && !pillars.G.some((x) => x.id === goal.id)) pillars.G.push(goal);
      });
    });
    return pillars;
  }, [sdgs]);

  const focusConfig = FOCUS_AREA_CONFIG[opportunity.focusArea] || {
    label: opportunity.focusArea,
    variant: "slate" as const,
  };

  const statusConfig =
    opportunity.status === "OPEN"
      ? { label: "Buka Proposal", variant: "blue" as const }
      : STATUS_CONFIG[opportunity.status] || {
          label: opportunity.status,
          variant: "navy" as const,
        };

  // Clean description removing raw JSON or bracketed classification tags
  const cleanDescription = opportunity.description
    ? opportunity.description.replace(/\n\n\[Klasifikasi SDGs:.*?\]/g, "").trim()
    : "";

  // Days remaining helper
  const daysRemaining = useMemo(() => {
    if (!opportunity.deadline) return null;
    const deadline = new Date(opportunity.deadline);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, [opportunity.deadline]);

  // Copy opportunity link
  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full pb-12">
      {/* 1. Top Navigation & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80 w-full">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E60A1] hover:text-[#073E8A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Peluang</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DBEAFE] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Tersalin!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Salin Tautan</span>
              </>
            )}
          </button>

          {!isManagement && onInvitePartner && opportunity.status === "OPEN" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onInvitePartner(opportunity)}
              leftIcon={<UserPlus className="w-3.5 h-3.5 text-[#0E60A1]" />}
              className="text-xs font-semibold text-[#0E60A1] border-[#DBEAFE] hover:bg-[#F4F9FF] cursor-pointer"
            >
              Undang Mitra
            </Button>
          )}

          {!isManagement && onEdit && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onEdit(opportunity)}
              leftIcon={<Edit className="w-3.5 h-3.5" />}
              className="text-xs font-semibold cursor-pointer"
            >
              Edit Peluang
            </Button>
          )}
        </div>
      </div>

      {/* 2. Main Opportunity Title Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusConfig.variant} size="md" hasDot>
            {statusConfig.label}
          </Badge>
          <Badge variant={focusConfig.variant} size="md">
            {focusConfig.label}
          </Badge>
          <span className="text-xs text-slate-500 ml-1">
            Dibuat pada {formatDate(opportunity.createdAt)}
          </span>
        </div>

        <h1
          className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight leading-snug"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {opportunity.title}
        </h1>
      </div>

      {/* 3. Responsive 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri: Banner, Deskripsi, dan Mitra Terundang (Lebar 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Banner Program Cover */}
          {opportunity.bannerUrl && !hasImgError ? (
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#DBEAFE] shadow-xs bg-[#0A2558]">
              <img
                src={opportunity.bannerUrl}
                alt={opportunity.title}
                onError={() => setHasImgError(true)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2558]/40 via-transparent to-transparent pointer-events-none" />
            </div>
          ) : (() => {
            const theme = FOCUS_THEMES[opportunity.focusArea] || FOCUS_THEMES.LAINNYA;
            const ThemeIcon = theme.icon;
            return (
              <div
                className={`relative w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-br ${theme.gradient} overflow-hidden flex flex-col justify-end p-6 shadow-xs select-none`}
              >
                <ThemeIcon className="w-40 h-40 text-white/15 absolute -right-4 -bottom-4 pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.25),transparent_70%)] pointer-events-none" />
                <div className="relative z-10 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#0A2558] text-xs font-bold shadow-2xs">
                    <ThemeIcon className="w-3.5 h-3.5" />
                    <span>{focusConfig.label}</span>
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Deskripsi & Ruang Lingkup */}
          <div className="p-6 rounded-2xl bg-white border border-[#DBEAFE] shadow-xs space-y-3">
            <h2 className="text-xs font-bold text-[#0A2558] uppercase tracking-wider block">
              Deskripsi Program &amp; Ruang Lingkup
            </h2>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {cleanDescription || "Tidak ada rincian deskripsi tambahan untuk peluang program ini."}
            </div>
          </div>

          {/* Mitra yang Diundang / Status Pengajuan Mitra */}
          <div className="p-6 rounded-2xl bg-white border border-[#DBEAFE] shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200/70 text-[#0E60A1] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold text-[#0A2558] uppercase tracking-wider">
                  Mitra Terundang ({invitations.length})
                </h2>
              </div>

              {!isManagement && onInvitePartner && opportunity.status === "OPEN" && (
                <button
                  type="button"
                  onClick={() => onInvitePartner(opportunity)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E60A1] hover:text-[#073E8A] transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Undang Mitra Baru</span>
                </button>
              )}
            </div>

            {isLoadingInvites ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Memuat daftar mitra yang diundang...
              </div>
            ) : invitations.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F8FBFF] border border-dashed border-[#CBE7FD] text-center space-y-1">
                <p className="text-xs text-[#0A2558] font-bold">
                  Belum ada mitra yang diundang langsung untuk inisiatif ini.
                </p>
                <p className="text-[11px] text-slate-500">
                  Gunakan menu Kurasi Mitra untuk menemukan lembaga nirlaba/NGO dan mengirimkan undangan kerja sama terarah.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-[#DBEAFE] overflow-hidden bg-white">
                {invitations.map((inv) => {
                  const isExpanded = expandedInviteIds.has(inv.id);
                  const partnerName = inv.partnerName || inv.partner?.name || "Organisasi Mitra";
                  const partnerCity = inv.partnerCity || inv.partner?.city;
                  const partnerLogo = inv.partnerLogo || inv.partner?.logoUrl;

                  return (
                    <div
                      key={inv.id}
                      className="p-4 transition-colors hover:bg-slate-50/70"
                    >
                      <div
                        onClick={() => toggleExpandInvite(inv.id)}
                        className="flex items-center justify-between gap-3 cursor-pointer select-none"
                        role="button"
                        aria-expanded={isExpanded}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <OpportunityPartnerAvatar
                            logoUrl={partnerLogo}
                            name={partnerName}
                          />
                          <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs sm:text-sm text-[#0A2558] hover:text-[#0E60A1] transition-colors truncate">
                                {partnerName}
                              </span>
                              {partnerCity && (
                                <span className="text-[11px] text-slate-500">
                                  • {partnerCity}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 block">
                              Diundang pada {formatDate(inv.createdAt)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {inv.status === "ACCEPTED" ? (
                            <Badge variant="emerald" size="sm" hasDot>
                              Menerima
                            </Badge>
                          ) : inv.status === "DECLINED" ? (
                            <Badge variant="rose" size="sm" hasDot>
                              Menolak
                            </Badge>
                          ) : inv.status === "OVERDUE" ? (
                            <Badge variant="rose" size="sm" hasDot>
                              Overdue
                            </Badge>
                          ) : (
                            <Badge variant="amber" size="sm" hasDot>
                              Menunggu Respons
                            </Badge>
                          )}
                          <div className="w-7 h-7 rounded-lg bg-slate-100/80 hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors">
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-[#0E60A1]" : ""
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-3 mt-3 border-t border-slate-100 text-xs text-slate-700 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#0E60A1]" />
                            <span>Pesan Undangan Kerja Sama:</span>
                          </div>
                          <div className="bg-[#F8FBFF] p-3.5 rounded-xl border border-[#DBEAFE] whitespace-pre-line leading-relaxed text-slate-700">
                            {inv.message || "Tidak ada catatan atau pesan khusus dalam undangan ini."}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Parameter Peluang & Klasifikasi SDGs/ESG (Lebar 1/3) */}
        <div className="space-y-6">
          {/* Ringkasan Parameter Peluang */}
          <div className="p-6 rounded-2xl bg-white border border-[#DBEAFE] shadow-xs space-y-4">
            <h2 className="text-xs font-bold text-[#0A2558] uppercase tracking-wider block border-b border-slate-100 pb-2.5">
              Parameter Peluang
            </h2>

            <div className="space-y-3.5">
              {/* Estimasi Anggaran */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DBEAFE]">
                <div className="flex items-start gap-2.5">
                  <Coins className="w-4 h-4 text-[#0E60A1] shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <span className="text-slate-500 text-[11px] font-semibold block">
                      Estimasi Pagu Anggaran
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#0A2558] block">
                      {opportunity.estimatedBudget && parseFloat(opportunity.estimatedBudget) > 0
                        ? formatRupiah(opportunity.estimatedBudget)
                        : "Fleksibel / Belum Ditentukan"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Batas Pengajuan Proposal */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DBEAFE]">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <span className="text-slate-500 text-[11px] font-semibold block">
                      Batas Waktu Proposal
                    </span>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-[#0A2558]">
                        {opportunity.deadline ? formatDate(opportunity.deadline) : "Terbuka / Tidak Dibatasi"}
                      </span>
                      {daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 14 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          Sisa {daysRemaining} hari
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Lokasi Sasaran */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DBEAFE]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0E60A1] shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <span className="text-slate-500 text-[11px] font-semibold block">
                      Wilayah Sasaran
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#0A2558] block truncate">
                      {[opportunity.targetCity, opportunity.targetProvince].filter(Boolean).join(", ") || "Nasional / Fleksibel"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Periode Pelaksanaan */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DBEAFE]">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <span className="text-slate-500 text-[11px] font-semibold block">
                      Periode Pelaksanaan
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#0A2558] block">
                      {opportunity.startDate && opportunity.endDate
                        ? `${formatDate(opportunity.startDate)} s/d ${formatDate(opportunity.endDate)}`
                        : opportunity.startDate
                        ? `Mulai ${formatDate(opportunity.startDate)}`
                        : "Sesuai Kesepakatan MoU"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Klasifikasi SDGs & Pemetaan Pilar ESG */}
          {sdgs.length > 0 && (
            <div className="p-6 rounded-2xl bg-white border border-[#DBEAFE] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h2 className="text-xs font-bold text-[#0A2558] uppercase tracking-wider block">
                  Klasifikasi SDGs &amp; ESG
                </h2>
                <span className="text-[10px] font-bold text-[#0E60A1] bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-full">
                  {sdgs.length} Sasaran
                </span>
              </div>

              {/* SDGs Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {sdgs.map((sdg) => (
                  <span
                    key={sdg.id}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg text-white shadow-2xs"
                    style={{
                      backgroundColor: sdg.color,
                    }}
                    title={sdg.description}
                  >
                    <span className="font-extrabold">{sdg.code}</span>
                    <span className="text-white/95">{sdg.name}</span>
                  </span>
                ))}
              </div>

              {/* Mapped ESG Pillars */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] grid grid-cols-3 gap-2 text-center text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    Lingkungan (E)
                  </span>
                  <span className="text-xs font-bold text-[#0E60A1]">
                    {mappedEsgPillars.E.length > 0 ? `${mappedEsgPillars.E.length} Sasaran` : "-"}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    Sosial (S)
                  </span>
                  <span className="text-xs font-bold text-[#0E60A1]">
                    {mappedEsgPillars.S.length > 0 ? `${mappedEsgPillars.S.length} Sasaran` : "-"}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    Tata Kelola (G)
                  </span>
                  <span className="text-xs font-bold text-[#0E60A1]">
                    {mappedEsgPillars.G.length > 0 ? `${mappedEsgPillars.G.length} Sasaran` : "-"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
