"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import {
  useSyncedDashboardMenu,
  resolveSubRouteFromPathname,
} from "../routing/dashboard-routes";
import { useDashboardSession } from "../context/DashboardSessionContext";
import { DashboardTabSkeleton } from "../common/DashboardTabSkeleton";
import {
  HeartHandshake,
  Handshake,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Search,
  Filter,
  Users,
  Compass,
  FileText,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Send,
  Building2,
  ShieldCheck,
  RefreshCw,
  XCircle,
  Mail,
  Phone,
  Globe,
  ArrowRight,
  Inbox,
  Check,
  ExternalLink,
  FileCheck2,
  Activity,
  TrendingUp,
  MessageSquare,
  Layers,
  BookOpen,
  HeartPulse,
  TreePine,
  RotateCcw,
  ClipboardCheck,
  X,
  PieChart,
  Target,
  Award,
  Wallet,
  Sprout,
  GraduationCap,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton, TableSkeleton } from "@/components/ui/skeleton";
import { DashboardHeader, BreadcrumbItem } from "../DashboardHeader";
import { PartnerSidebar } from "./PartnerSidebar";
import { DashboardHeaderBackdrop } from "../common/DashboardPageHeader";
import type { UserProfileData } from "../UserProfileModal";
import { FilledKpiIcon } from "../common/FilledKpiIcons";
import { FOCUS_THEMES } from "../company/partners/PartnerCurationView";
import {
  PartnerNavMenu,
  PartnerProfile,
  OpportunityItem,
  ProposalItem,
  PartnerOpportunityInvitationItem,
  PartnerCollaborationItem,
  PartnerProgramItem,
} from "./types";

const TabLoading = () => <DashboardTabSkeleton />;

const SubmitProposalPageView = dynamic(
  () => import("./SubmitProposalPageView").then((m) => m.SubmitProposalPageView),
  { loading: TabLoading }
);
const PartnerProposalDetailFullPageView = dynamic(
  () => import("./proposals/PartnerProposalDetailFullPageView").then((m) => m.PartnerProposalDetailFullPageView),
  { loading: TabLoading }
);
const PartnerOpportunityDetailPageView = dynamic(
  () => import("./PartnerOpportunityDetailPageView").then((m) => m.PartnerOpportunityDetailPageView),
  { loading: TabLoading }
);
const PartnerCollaborationDetailFullPageView = dynamic(
  () => import("./collaborations/PartnerCollaborationDetailFullPageView").then((m) => m.PartnerCollaborationDetailFullPageView),
  { loading: TabLoading }
);
const PartnerProgramDetailPageView = dynamic(
  () => import("./PartnerProgramDetailPageView").then((m) => m.PartnerProgramDetailPageView),
  { loading: TabLoading }
);
const PartnerOverviewView = dynamic(
  () => import("./overview/PartnerOverviewView").then((m) => m.PartnerOverviewView),
  { loading: TabLoading }
);
const EsgAnalyticsView = dynamic(
  () => import("../analytics/EsgAnalyticsView").then((m) => m.EsgAnalyticsView),
  { loading: TabLoading }
);
const ConversationCenterView = dynamic(
  () => import("../conversations/ConversationCenterView").then((m) => m.ConversationCenterView),
  { loading: TabLoading }
);
const PartnerFullProfileView = dynamic(
  () => import("./profile/PartnerFullProfileView").then((m) => m.PartnerFullProfileView),
  { loading: TabLoading }
);
const CompanyFullProfileView = dynamic(
  () => import("../company/profile/CompanyFullProfileView").then((m) => m.CompanyFullProfileView),
  { loading: TabLoading }
);
const ChatbotView = dynamic(
  () => import("../chat/ChatbotView").then((m) => m.ChatbotView),
  { loading: TabLoading }
);
const UserProfileModal = dynamic(
  () => import("../UserProfileModal").then((m) => m.UserProfileModal),
  { ssr: false }
);
const RespondInvitationModal = dynamic(
  () => import("./RespondInvitationModal").then((m) => m.RespondInvitationModal),
  { ssr: false }
);
const InvitationDetailModal = dynamic(
  () => import("./InvitationDetailModal").then((m) => m.InvitationDetailModal),
  { ssr: false }
);
const EditProposalModal = dynamic(
  () => import("./EditProposalModal").then((m) => m.EditProposalModal),
  { ssr: false }
);
import {
  FOCUS_AREA_CONFIG,
  STATUS_CONFIG,
  PROPOSAL_STATUS_CONFIG,
  INVITATION_STATUS_CONFIG,
  COLLABORATION_STATUS_CONFIG,
  PROGRAM_STATUS_CONFIG,
  formatRupiah,
  formatDate,
  cleanProposalText,
} from "./helpers";
import { csrFocusAreaEnum, CsrFocusArea } from "@/db/schema/csr-focus-areas";
import { parseCollaborationPlan } from "../common/collaboration-plan";

function cleanProposalTitle(str: string | undefined | null): string {
  if (!str) return "";
  return str
    .replace(/(?:\.\s*|\s+)?Proposal_CSR_[A-Za-z0-9_.]+(?:\.\.\.)?/gi, "")
    .trim();
}

interface PartnerDashboardViewProps {
  user: UserProfileData;
  onLogout?: () => void;
  onProfileUpdated?: (updatedUser: UserProfileData) => void;
}


interface OpportunityCardProps {
  opp: OpportunityItem;
  existingProposal?: ProposalItem;
  onSelectDetail: (opp: OpportunityItem) => void;
  onSelectProposal: (opp: OpportunityItem) => void;
  onSelectExistingProposal: (prop: ProposalItem) => void;
  onViewCompany: (companyId: string) => void;
}

const getFocusAreaIcon = (area: string) => {
  switch (area) {
    case "PENDIDIKAN":
      return <BookOpen className="w-5 h-5 text-blue-600" />;
    case "KESEHATAN":
      return <HeartPulse className="w-5 h-5 text-rose-600" />;
    case "LINGKUNGAN":
      return <TreePine className="w-5 h-5 text-emerald-600" />;
    case "PEMBERDAYAAN_EKONOMI":
      return <TrendingUp className="w-5 h-5 text-amber-600" />;
    case "INFRASTRUKTUR_SOSIAL":
      return <Building2 className="w-5 h-5 text-purple-600" />;
    case "TANGGAP_BENCANA":
      return <ShieldCheck className="w-5 h-5 text-rose-600" />;
    default:
      return <Compass className="w-5 h-5 text-teal-600" />;
  }
};

const getFocusAreaGradient = (area: string) => {
  switch (area) {
    case "PENDIDIKAN":
      return "from-blue-50/80 via-slate-50 to-indigo-50/40";
    case "KESEHATAN":
      return "from-rose-50/80 via-slate-50 to-pink-50/40";
    case "LINGKUNGAN":
      return "from-emerald-50/80 via-slate-50 to-teal-50/40";
    case "PEMBERDAYAAN_EKONOMI":
      return "from-amber-50/80 via-slate-50 to-orange-50/40";
    case "INFRASTRUKTUR_SOSIAL":
      return "from-purple-50/80 via-slate-50 to-violet-50/40";
    case "TANGGAP_BENCANA":
      return "from-rose-50/80 via-slate-50 to-orange-50/40";
    default:
      return "from-slate-100 via-slate-50 to-teal-50/40";
  }
};

function getProgramCategoryVisual(focusArea: string | undefined | null) {
  switch (focusArea) {
    case "LINGKUNGAN":
    case "LINGKUNGAN_HIDUP":
      return {
        label: "Lingkungan & Alam",
        icon: Sprout,
        thumbnailBg: "bg-emerald-50/70 border border-emerald-100",
        iconColor: "text-emerald-700",
        badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
      };
    case "PENDIDIKAN":
      return {
        label: "Pendidikan",
        icon: GraduationCap,
        thumbnailBg: "bg-indigo-50/70 border border-indigo-100",
        iconColor: "text-indigo-700",
        badgeClass: "bg-indigo-50 text-indigo-700 border border-indigo-200/70",
      };
    case "KESEHATAN":
      return {
        label: "Kesehatan",
        icon: HeartPulse,
        thumbnailBg: "bg-rose-50/70 border border-rose-100",
        iconColor: "text-rose-700",
        badgeClass: "bg-rose-50 text-rose-700 border border-rose-200/70",
      };
    case "PEMBERDAYAAN_EKONOMI":
      return {
        label: "Pemberdayaan Ekonomi",
        icon: TrendingUp,
        thumbnailBg: "bg-amber-50/70 border border-amber-100",
        iconColor: "text-amber-700",
        badgeClass: "bg-amber-50 text-amber-700 border border-amber-200/70",
      };
    case "INFRASTRUKTUR_SOSIAL":
      return {
        label: "Infrastruktur Sosial",
        icon: Building2,
        thumbnailBg: "bg-sky-50/70 border border-sky-100",
        iconColor: "text-sky-700",
        badgeClass: "bg-sky-50 text-sky-700 border border-sky-200/70",
      };
    case "TANGGAP_BENCANA":
      return {
        label: "Tanggap Bencana",
        icon: ShieldAlert,
        thumbnailBg: "bg-orange-50/70 border border-orange-100",
        iconColor: "text-orange-700",
        badgeClass: "bg-orange-50 text-orange-700 border border-orange-200/70",
      };
    default:
      return {
        label: "Inisiatif Umum",
        icon: Layers,
        thumbnailBg: "bg-slate-50 border border-slate-200/80",
        iconColor: "text-slate-700",
        badgeClass: "bg-slate-50 text-slate-700 border border-slate-200/70",
      };
  }
}

function renderProgramStatusPill(status: string, pendingVerification: number = 0) {
  if (pendingVerification > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Menunggu Verifikasi</span>
      </span>
    );
  }

  switch (status) {
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Selesai</span>
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-800 border border-indigo-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
          <span>Sedang Berjalan</span>
        </span>
      );
    case "PLANNED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200/80">
          <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span>Persiapan</span>
        </span>
      );
    case "ON_HOLD":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
          <span>Ditunda</span>
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
          <span>Dibatalkan</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
          <span>{status}</span>
        </span>
      );
  }
}

function OpportunityCard({
  opp,
  existingProposal,
  onSelectDetail,
  onSelectProposal,
  onSelectExistingProposal,
  onViewCompany,
}: OpportunityCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const focusConfig = FOCUS_AREA_CONFIG[opp.focusArea] || {
    label: opp.focusArea,
    variant: "slate" as const,
  };

  const deadlineDate = opp.deadline ? new Date(opp.deadline) : null;
  const isExpired = deadlineDate ? deadlineDate < new Date() : false;
  const diffDays = deadlineDate
    ? Math.ceil((deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 999;
  const isClosingSoon = !isExpired && diffDays >= 0 && diffDays <= 7;
  const isClosed = (opp.status && opp.status !== "OPEN") || isExpired;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-[#10519B]/30 transition-all duration-200 overflow-hidden flex flex-col justify-between group">
      <div>
        {/* 1. Banner atau Fallback Visual */}
        <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-50 border-b border-slate-100">
          {opp.bannerUrl && !imgFailed ? (
            <img
              src={opp.bannerUrl}
              alt=""
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (() => {
            const theme = FOCUS_THEMES[opp.focusArea] || FOCUS_THEMES.LAINNYA;
            const ThemeIcon = theme.icon;
            return (
              <div
                className={`w-full h-full bg-gradient-to-br ${theme.gradient} relative overflow-hidden flex items-center justify-end pr-5 select-none`}
              >
                <ThemeIcon className="w-28 h-28 text-white/15 absolute -right-3 -bottom-3 pointer-events-none group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.25),transparent_70%)] pointer-events-none" />
              </div>
            );
          })()}

          {/* 2. Badge Bidang Fokus */}
          <div className="absolute top-3 left-3 z-10">
            <Badge variant={focusConfig.variant} size="sm" className="shadow-2xs font-semibold">
              {focusConfig.label}
            </Badge>
          </div>

          {/* Status Penutupan / Tenggat Berakhir / Segera Ditutup */}
          <div className="absolute top-3 right-3 z-10">
            {isClosed ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/85 text-white backdrop-blur-xs shadow-2xs">
                {isExpired ? "Tenggat Berakhir" : "Ditutup"}
              </span>
            ) : isClosingSoon ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white backdrop-blur-xs shadow-2xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Segera Ditutup ({diffDays} hari)</span>
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white backdrop-blur-xs shadow-2xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>Terbuka</span>
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          {/* 3. Nama Perusahaan Penyelenggara */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Building2 className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (opp.companyId) onViewCompany(opp.companyId);
              }}
              className="font-semibold text-slate-700 hover:text-[#10519B] hover:underline truncate text-left transition-colors cursor-pointer"
              title="Lihat Profil Perusahaan"
            >
              {opp.companyName || "Perusahaan Penyelenggara"}
            </button>
          </div>

          {/* 4. Judul Peluang CSR (Paling Menonjol) */}
          <h3
            className="font-bold text-[#0A2558] text-base leading-snug line-clamp-2 min-h-[44px]"
            title={opp.title}
          >
            {opp.title}
          </h3>

          {/* 5. Deskripsi Singkat (Maks 2 Baris) */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[36px]">
            {opp.description || "Tidak ada ringkasan deskripsi untuk inisiatif ini."}
          </p>

          {/* Metadata: Lokasi & Deadline */}
          <div className="pt-2 space-y-1.5 border-t border-slate-100 text-xs">
            {/* 6. Lokasi Sasaran */}
            <div className="flex items-center gap-1.5 text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-medium text-slate-600">
                {[opp.targetCity, opp.targetProvince].filter(Boolean).join(", ") || "Nasional / Seluruh Wilayah"}
              </span>
            </div>

            {/* 7. Batas Pengajuan Proposal */}
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-500 font-medium">Batas Pengajuan:</span>
              <span className={`font-semibold ${isExpired ? "text-rose-600 font-bold" : isClosingSoon ? "text-amber-700 font-bold" : "text-slate-800"}`}>
                {opp.deadline
                  ? isExpired
                    ? `${formatDate(opp.deadline)} (Tenggat Berakhir)`
                    : isClosingSoon
                    ? `${formatDate(opp.deadline)} (Segera Ditutup)`
                    : formatDate(opp.deadline)
                  : "Terbuka / Fleksibel"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 8. Estimasi Anggaran & 9. Tombol Tindakan */}
      <div className="p-5 pt-0 space-y-3">
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">Alokasi Anggaran:</span>
          <span className="text-sm font-extrabold text-[#10519B]">
            {formatRupiah(opp.estimatedBudget)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Tombol Detail */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${existingProposal ? "shrink-0 px-3.5" : "flex-1"} text-xs font-semibold text-slate-700 hover:bg-slate-50 border-slate-200 rounded-xl cursor-pointer`}
            onClick={() => onSelectDetail(opp)}
            leftIcon={<Eye className="w-3.5 h-3.5 shrink-0" />}
          >
            Detail
          </Button>

          {/* Tombol Ajukan / Status Proposal */}
          {existingProposal ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1 min-w-0 text-xs font-semibold border-[#DBEAFE] bg-[#EDF6FF] text-[#10519B] hover:bg-blue-100/70 rounded-xl cursor-pointer"
              onClick={() => onSelectExistingProposal(existingProposal)}
              leftIcon={<FileCheck2 className="w-3.5 h-3.5 text-[#10519B] shrink-0" />}
              title={`Proposal Diajukan (${PROPOSAL_STATUS_CONFIG[existingProposal.status]?.label || existingProposal.status}). Klik untuk melihat detail proposal Anda.`}
            >
              <span className="truncate">
                Diajukan ({PROPOSAL_STATUS_CONFIG[existingProposal.status]?.label || existingProposal.status})
              </span>
            </Button>
          ) : isClosed ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              className="flex-1 text-xs font-semibold bg-slate-100 text-slate-400 border-slate-200 rounded-xl cursor-not-allowed opacity-75"
              title={isExpired ? "Batas pengajuan proposal telah berakhir" : "Peluang CSR telah ditutup"}
            >
              {isExpired ? "Tenggat Berakhir" : "Ditutup"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="flex-1 text-xs font-bold cursor-pointer bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl shadow-xs"
              onClick={() => onSelectProposal(opp)}
              leftIcon={<Send className="w-3.5 h-3.5 shrink-0" />}
            >
              Ajukan Proposal
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PartnerDashboardView({ user, onLogout, onProfileUpdated }: PartnerDashboardViewProps) {
  // Navigation Menu state
  const pathname = usePathname();
  const router = useRouter();
  const { organizationName: sessionOrgName, setOrganizationName: setSessionOrgName } =
    useDashboardSession();
  const [currentUser, setCurrentUser] = useState<UserProfileData>(user);
  const [isUserProfileModalOpen, setIsUserProfileModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useSyncedDashboardMenu<PartnerNavMenu>(user.role, "overview");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activeCollaborationChatId, setActiveCollaborationChatId] = useState<string | null>(null);

  const navigateToSubRoute = useCallback(
    (targetPath: string) => {
      const current = (pathname || "").replace(/\/+$/, "");
      const normalized = targetPath.replace(/\/+$/, "");
      if (current !== normalized) {
        router.push(normalized);
      }
    },
    [pathname, router]
  );

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  useEffect(() => {
    const handleOpenChatEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ collaborationId?: string }>;
      setSelectedProgramForDetail(null);
      if (customEvent.detail?.collaborationId) {
        setActiveCollaborationChatId(customEvent.detail.collaborationId);
      }
      setActiveMenu("conversations");
    };

    window.addEventListener("sipena:open-chat", handleOpenChatEvent);
    return () => window.removeEventListener("sipena:open-chat", handleOpenChatEvent);
  }, []);

  // Data states
  const [partner, setPartner] = useState<PartnerProfile | null>(null);

  useEffect(() => {
    if (partner?.name) {
      setSessionOrgName(partner.name);
    }
  }, [partner?.name, setSessionOrgName]);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [invitations, setInvitations] = useState<PartnerOpportunityInvitationItem[]>([]);
  const [collaborations, setCollaborations] = useState<PartnerCollaborationItem[]>([]);
  const [programs, setPrograms] = useState<PartnerProgramItem[]>([]);
  const [activityPage, setActivityPage] = useState(1);
  const ACTIVITIES_PER_PAGE = 5;

  // Loading states
  const [isLoadingPartner, setIsLoadingPartner] = useState(true);
  const [isLoadingOpportunities, setIsLoadingOpportunities] = useState(true);
  const [isLoadingProposals, setIsLoadingProposals] = useState(false);
  const [isLoadingInvitations, setIsLoadingInvitations] = useState(false);
  const [isLoadingCollaborations, setIsLoadingCollaborations] = useState(false);
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(false);

  // Filters
  const [exploreSearch, setExploreSearch] = useState("");
  const [exploreFocusFilter, setExploreFocusFilter] = useState<string>("ALL");
  const [exploreLocationFilter, setExploreLocationFilter] = useState<string>("ALL");
  const [exploreStatusFilter, setExploreStatusFilter] = useState<string>("ALL");

  // Distinct locations for explore filter dropdown
  const availableLocations = useMemo(() => {
    const locSet = new Set<string>();
    opportunities.forEach((o) => {
      if (o.targetProvince) locSet.add(o.targetProvince.trim());
      if (o.targetCity) locSet.add(o.targetCity.trim());
    });
    return Array.from(locSet).filter(Boolean).sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const isAnyExploreFilterActive =
    exploreSearch.trim().length > 0 ||
    exploreFocusFilter !== "ALL" ||
    exploreLocationFilter !== "ALL" ||
    exploreStatusFilter !== "ALL";

  const handleResetExploreFilters = () => {
    setExploreSearch("");
    setExploreFocusFilter("ALL");
    setExploreLocationFilter("ALL");
    setExploreStatusFilter("ALL");
  };
  const [proposalSearch, setProposalSearch] = useState("");
  const [proposalStatusFilter, setProposalStatusFilter] = useState<string>("ALL");
  const [invitationSearch, setInvitationSearch] = useState("");
  const [invitationStatusFilter, setInvitationStatusFilter] = useState<string>("ALL");
  const [collabSearch, setCollabSearch] = useState("");
  const [collabStatusFilter, setCollabStatusFilter] = useState<string>("ALL");
  const [programSearch, setProgramSearch] = useState("");
  const [programStatusFilter, setProgramStatusFilter] = useState<string>("ALL");
  const [programFocusFilter, setProgramFocusFilter] = useState<string>("ALL");
  const [programPage, setProgramPage] = useState(1);

  // Modals state
  const [selectedOppForDetail, setSelectedOppForDetail] = useState<OpportunityItem | null>(null);
  const [selectedOppForProposal, setSelectedOppForProposal] = useState<OpportunityItem | null>(null);
  const [selectedProposalForDetail, setSelectedProposalForDetail] = useState<ProposalItem | null>(null);
  const [selectedCollabForDetail, setSelectedCollabForDetail] = useState<PartnerCollaborationItem | null>(null);
  const [selectedProgramForDetail, setSelectedProgramForDetail] = useState<PartnerProgramItem | null>(null);
  const [selectedCompanyForDetail, setSelectedCompanyForDetail] = useState<any | null>(null);
  const [isLoadingCompanyDetail, setIsLoadingCompanyDetail] = useState(false);

  // Invitation Modals
  const [selectedInvitationForDetail, setSelectedInvitationForDetail] =
    useState<PartnerOpportunityInvitationItem | null>(null);
  const [selectedInvitationForRespond, setSelectedInvitationForRespond] =
    useState<PartnerOpportunityInvitationItem | null>(null);
  const [invitationResponseType, setInvitationResponseType] =
    useState<"ACCEPTED" | "DECLINED">("ACCEPTED");
  const [isRespondModalOpen, setIsRespondModalOpen] = useState(false);
  const [isInvitationDetailModalOpen, setIsInvitationDetailModalOpen] = useState(false);

  // Proposal Edit Modal
  const [proposalForEdit, setProposalForEdit] = useState<ProposalItem | null>(null);
  const [isEditProposalModalOpen, setIsEditProposalModalOpen] = useState(false);

  const handleOpenOpportunityDetailFromInvitation = async (
    inv: PartnerOpportunityInvitationItem
  ) => {
    const oppMatch = opportunities.find((o) => o.id === inv.opportunityId);
    if (oppMatch) {
      setSelectedOppForProposal(null);
      setSelectedOppForDetail(oppMatch);
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`/api/opportunities/${inv.opportunityId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setSelectedOppForProposal(null);
          setSelectedOppForDetail(json.data);
          return;
        }
      }
    } catch {
      // Fallback to data already present on the invitation item
    }

    setSelectedOppForProposal(null);
    setSelectedOppForDetail({
      id: inv.opportunityId,
      companyId: inv.companyId,
      title: inv.opportunityTitle || "Peluang CSR",
      description: inv.opportunityDescription || "",
      focusArea: (inv.opportunityFocusArea as any) || "LAINNYA",
      targetCity: inv.opportunityTargetLocation || null,
      estimatedBudget: inv.opportunityBudget || null,
      deadline: inv.opportunityDeadline || null,
      bannerUrl: inv.opportunityBanner || null,
      status: (inv.opportunityStatus as any) || "OPEN",
      companyName: inv.companyName || "Perusahaan Sponsor",
      companyLogo: inv.companyLogo || null,
      companyCity: inv.companyCity || null,
      createdAt: inv.createdAt,
    });
  };

  const handleViewCompanyDetail = async (companyId: string) => {
    setIsLoadingCompanyDetail(true);
    try {
      const res = await fetch(`/api/companies/${companyId}`);
      if (res.ok) {
        const json = await res.json();
        setSelectedOppForDetail(null);
        setSelectedOppForProposal(null);
        setSelectedCompanyForDetail(json.data);
        setActiveMenu("explore");
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingCompanyDetail(false);
    }
  };

  const handleSelectMenu = (menu: string) => {
    setSelectedOppForProposal(null);
    setSelectedOppForDetail(null);
    setSelectedCompanyForDetail(null);
    if (menu !== "programs" || activeMenu === "programs") {
      setSelectedProgramForDetail(null);
    }
    if (menu !== "collaborations" || activeMenu === "collaborations") {
      setSelectedCollabForDetail(null);
    }
    if (menu !== "proposals" || activeMenu === "proposals") {
      setSelectedProposalForDetail(null);
    }
    setActiveMenu(menu as PartnerNavMenu);
  };

  // Sync deep-linked sub-routes (/dashboard/explore/[id], /[id]/apply, /proposals/[id], /collaborations/[id], /programs/[id])
  useEffect(() => {
    const sub = resolveSubRouteFromPathname(pathname, user.role);
    if (sub.menu === "explore") {
      if (sub.action === "apply" && sub.entityId) {
        const found = opportunities.find((o) => o.id === sub.entityId);
        if (found) {
          setSelectedOppForProposal(found);
          setSelectedOppForDetail(null);
        }
      } else if (sub.action === "detail" && sub.entityId) {
        const found = opportunities.find((o) => o.id === sub.entityId);
        if (found) {
          setSelectedOppForDetail(found);
          setSelectedOppForProposal(null);
        }
      } else {
        setSelectedOppForProposal(null);
        setSelectedOppForDetail(null);
      }
    } else if (sub.menu === "proposals") {
      setSelectedOppForProposal(null);
      setSelectedOppForDetail(null);
      if (sub.action === "detail" && sub.entityId) {
        const found = proposals.find((p) => p.id === sub.entityId);
        if (found) setSelectedProposalForDetail(found);
      } else {
        setSelectedProposalForDetail(null);
      }
    } else if (sub.menu === "collaborations") {
      setSelectedOppForProposal(null);
      setSelectedOppForDetail(null);
      if (sub.action === "detail" && sub.entityId) {
        const found = collaborations.find((c) => c.id === sub.entityId);
        if (found) setSelectedCollabForDetail(found);
      } else {
        setSelectedCollabForDetail(null);
      }
    } else if (sub.menu === "programs") {
      setSelectedOppForProposal(null);
      setSelectedOppForDetail(null);
      if (sub.action === "detail" && sub.entityId) {
        const found = programs.find((p) => p.id === sub.entityId);
        if (found) setSelectedProgramForDetail(found);
      } else {
        setSelectedProgramForDetail(null);
      }
    } else {
      setSelectedOppForProposal(null);
      setSelectedOppForDetail(null);
    }
  }, [pathname, user.role, opportunities, proposals, collaborations, programs]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.getItem("accessToken");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; max-age=0";
      window.location.href = "/login";
    }
  };

  // --- Data Fetching ---

  const fetchPartnerProfile = async () => {
    setIsLoadingPartner(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("/api/partners/current", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setPartner(json.data);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingPartner(false);
    }
  };

  const fetchOpportunities = async () => {
    setIsLoadingOpportunities(true);
    try {
      const res = await fetch("/api/opportunities?limit=50&status=OPEN");
      if (res.ok) {
        const json = await res.json();
        setOpportunities(json.data?.data || []);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingOpportunities(false);
    }
  };

  const fetchProposals = async () => {
    setIsLoadingProposals(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("/api/proposals/my-partner?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setProposals(json.data?.data || []);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingProposals(false);
    }
  };

  const fetchInvitations = async () => {
    setIsLoadingInvitations(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("/api/opportunities/my-invitations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setInvitations(json.data || []);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingInvitations(false);
    }
  };

  const fetchCollaborations = async () => {
    setIsLoadingCollaborations(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("/api/collaborations?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data)
          ? json.data
          : Array.isArray(json.data?.data)
            ? json.data.data
            : [];
        setCollaborations(list);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingCollaborations(false);
    }
  };

  const fetchPrograms = async () => {
    setIsLoadingPrograms(true);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;
      const res = await fetch("/api/programs?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data)
          ? json.data
          : Array.isArray(json.data?.data)
            ? json.data.data
            : [];
        setPrograms(list);
      }
    } catch {
      // silent fallback
    } finally {
      setIsLoadingPrograms(false);
    }
  };

  useEffect(() => {
    fetchPartnerProfile();
    fetchOpportunities();
    fetchProposals();
    fetchInvitations();
    fetchCollaborations();
    fetchPrograms();
  }, [user.partnerId]);

  const handleRefreshAll = () => {
    fetchPartnerProfile();
    fetchOpportunities();
    fetchProposals();
    fetchInvitations();
    fetchCollaborations();
    fetchPrograms();
  };

  // Responding to opportunity invitation
  const handleRespondInvitation = async (invitationId: string, status: "ACCEPTED" | "DECLINED", oppItem?: OpportunityItem) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(`/api/opportunities/my-invitations/${invitationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        fetchInvitations();
        if (status === "ACCEPTED" && oppItem) {
          setSelectedOppForProposal(oppItem);
        }
      }
    } catch {
      // silent error
    }
  };

  // --- Computed Metrics ---
  const pendingInvitations = useMemo(
    () => invitations.filter((i) => i.status === "INVITED"),
    [invitations]
  );

  const activeProposals = useMemo(
    () => proposals.filter((p) => p.status === "SUBMITTED" || p.status === "UNDER_REVIEW"),
    [proposals]
  );

  const negotiatingCollabs = useMemo(
    () => collaborations.filter((c) => c.status === "NEGOTIATION"),
    [collaborations]
  );

  const agreedCollabs = useMemo(
    () => collaborations.filter((c) => c.status === "AGREED"),
    [collaborations]
  );

  const totalAgreedCollabBudget = useMemo(() => {
    return agreedCollabs.reduce((acc, curr) => {
      const num = curr.finalBudget ? parseFloat(curr.finalBudget) : 0;
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
  }, [agreedCollabs]);

  const inProgressPrograms = useMemo(
    () => programs.filter((p) => p.status === "IN_PROGRESS"),
    [programs]
  );

  const completedPrograms = useMemo(
    () => programs.filter((p) => p.status === "COMPLETED"),
    [programs]
  );

  const totalProgramBudget = useMemo(() => {
    return programs.reduce((acc, curr) => {
      const num = curr.budget ? parseFloat(curr.budget) : 0;
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
  }, [programs]);

  const totalSpentBudget = useMemo(() => {
    return programs.reduce((acc, curr) => {
      const num = curr.spentBudget ? parseFloat(curr.spentBudget) : 0;
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
  }, [programs]);

  const budgetAbsorptionRate =
    totalProgramBudget > 0 ? Math.round((totalSpentBudget / totalProgramBudget) * 100) : 0;

  // 1. Metrik Proposal & Pipeline Kemitraan
  const proposalStats = useMemo(() => {
    const total = proposals.length;
    const accepted = proposals.filter((p) => p.status === "ACCEPTED").length;
    const underReview = proposals.filter((p) => p.status === "SUBMITTED" || p.status === "UNDER_REVIEW").length;
    const revision = proposals.filter((p) => p.status === "REVISION_REQUESTED").length;
    const rejected = proposals.filter((p) => p.status === "REJECTED").length;
    const decided = accepted + rejected;
    const winRate = decided > 0 ? Math.round((accepted / decided) * 100) : total > 0 && accepted > 0 ? Math.round((accepted / total) * 100) : 0;
    return {
      total,
      accepted,
      underReview,
      revision,
      rejected,
      winRate,
    };
  }, [proposals]);

  // 2. Metrik Distribusi Sektor / Bidang Fokus CSR
  const sectorDistribution = useMemo(() => {
    if (programs.length === 0) return [];
    const map = new Map<string, { focusArea: string; count: number; totalBudget: number }>();
    programs.forEach((p) => {
      const fa = p.focusArea || "LAINNYA";
      const b = p.budget ? parseFloat(p.budget) : 0;
      if (!map.has(fa)) {
        map.set(fa, { focusArea: fa, count: 0, totalBudget: 0 });
      }
      const item = map.get(fa)!;
      item.count += 1;
      item.totalBudget += isNaN(b) ? 0 : b;
    });
    const list = Array.from(map.values()).map((s) => ({
      ...s,
      percentage: Math.round((s.count / programs.length) * 100),
    }));
    list.sort((a, b) => b.count - a.count);
    return list;
  }, [programs]);

  // 3. Metrik Capaian Dampak Sosial & Pelaksanaan Lapangan
  const impactSummary = useMemo(() => {
    let totalBeneficiaries = 0;
    let totalProgressSum = 0;
    let programsWithProgress = 0;

    programs.forEach((p) => {
      const bStr = p.actualBeneficiaries || p.targetBeneficiaries;
      if (bStr) {
        const match = bStr.match(/\d[\d.,]*/);
        if (match) {
          const num = parseInt(match[0].replace(/[.,]/g, ""), 10);
          if (!isNaN(num)) totalBeneficiaries += num;
        }
      }
      if (p.activityProgressPercent !== undefined && p.activityProgressPercent !== null) {
        totalProgressSum += p.activityProgressPercent;
        programsWithProgress += 1;
      }
    });

    const averageProgress = programsWithProgress > 0 ? Math.round(totalProgressSum / programsWithProgress) : 0;

    return {
      totalBeneficiaries,
      averageProgress,
      totalPrograms: programs.length,
      inProgressCount: inProgressPrograms.length,
      completedCount: completedPrograms.length,
    };
  }, [programs, inProgressPrograms, completedPrograms]);

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      const matchSearch =
        (p.title && p.title.toLowerCase().includes(programSearch.toLowerCase())) ||
        (p.companyName && p.companyName.toLowerCase().includes(programSearch.toLowerCase())) ||
        (p.opportunityTitle && p.opportunityTitle.toLowerCase().includes(programSearch.toLowerCase())) ||
        (p.targetCity && p.targetCity.toLowerCase().includes(programSearch.toLowerCase())) ||
        (p.actualBeneficiaries && p.actualBeneficiaries.toLowerCase().includes(programSearch.toLowerCase()));

      const matchStatus =
        programStatusFilter === "ALL" || p.status === programStatusFilter;

      const matchFocus =
        programFocusFilter === "ALL" || p.focusArea === programFocusFilter;

      return matchSearch && matchStatus && matchFocus;
    });
  }, [programs, programSearch, programStatusFilter, programFocusFilter]);

  const PROGRAM_ITEMS_PER_PAGE = 5;
  const totalProgramPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredPrograms.length / PROGRAM_ITEMS_PER_PAGE));
  }, [filteredPrograms.length]);

  const paginatedPrograms = useMemo(() => {
    const start = (programPage - 1) * PROGRAM_ITEMS_PER_PAGE;
    return filteredPrograms.slice(start, start + PROGRAM_ITEMS_PER_PAGE);
  }, [filteredPrograms, programPage]);

  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((c) => {
      const matchSearch =
        (c.companyName && c.companyName.toLowerCase().includes(collabSearch.toLowerCase())) ||
        (c.opportunityTitle && c.opportunityTitle.toLowerCase().includes(collabSearch.toLowerCase())) ||
        (c.proposalTitle && c.proposalTitle.toLowerCase().includes(collabSearch.toLowerCase())) ||
        (c.notes && c.notes.toLowerCase().includes(collabSearch.toLowerCase()));

      const matchStatus =
        collabStatusFilter === "ALL" || c.status === collabStatusFilter;

      return matchSearch && matchStatus;
    });
  }, [collaborations, collabSearch, collabStatusFilter]);

  const totalProposedBudget = useMemo(() => {
    return proposals.reduce((acc, curr) => {
      const num = curr.proposedBudget ? parseFloat(curr.proposedBudget) : 0;
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
  }, [proposals]);

  // Filtered Opportunities for Explore
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((o) => {
      const q = exploreSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        o.title.toLowerCase().includes(q) ||
        (o.companyName && o.companyName.toLowerCase().includes(q)) ||
        (o.targetCity && o.targetCity.toLowerCase().includes(q)) ||
        (o.targetProvince && o.targetProvince.toLowerCase().includes(q)) ||
        (o.description && o.description.toLowerCase().includes(q));

      const matchesFocus =
        exploreFocusFilter === "ALL" || o.focusArea === exploreFocusFilter;

      const matchesLocation =
        exploreLocationFilter === "ALL" ||
        (o.targetCity && o.targetCity.toLowerCase() === exploreLocationFilter.toLowerCase()) ||
        (o.targetProvince && o.targetProvince.toLowerCase() === exploreLocationFilter.toLowerCase());

      const deadlineDate = o.deadline ? new Date(o.deadline) : null;
      const isExpired = deadlineDate ? deadlineDate < new Date() : false;
      const diffDays = deadlineDate
        ? Math.ceil((deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : 999;
      const isClosingSoon = !isExpired && diffDays >= 0 && diffDays <= 7;
      const isClosed = (o.status && o.status !== "OPEN") || isExpired;

      let matchesStatus = true;
      if (exploreStatusFilter === "OPEN") {
        matchesStatus = !isClosed;
      } else if (exploreStatusFilter === "CLOSING_SOON") {
        matchesStatus = isClosingSoon && !isClosed;
      } else if (exploreStatusFilter === "CLOSED") {
        matchesStatus = isClosed;
      }

      return matchesSearch && matchesFocus && matchesLocation && matchesStatus;
    });
  }, [opportunities, exploreSearch, exploreFocusFilter, exploreLocationFilter, exploreStatusFilter]);

  const exploreGridClass = useMemo(() => {
    if (filteredOpportunities.length === 1) {
      return "grid grid-cols-1 md:grid-cols-2 max-w-3xl gap-5";
    }
    if (filteredOpportunities.length === 2) {
      return "grid grid-cols-1 md:grid-cols-2 gap-5";
    }
    return "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5";
  }, [filteredOpportunities.length]);

  // Filtered Proposals with Search & Status Filter
  const filteredProposals = useMemo(() => {
    return proposals.filter((p) => {
      const matchStatus = proposalStatusFilter === "ALL" || p.status === proposalStatusFilter;
      const q = proposalSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.companyName && p.companyName.toLowerCase().includes(q)) ||
        (p.opportunityTitle && p.opportunityTitle.toLowerCase().includes(q)) ||
        (p.feedback && p.feedback.toLowerCase().includes(q));

      return matchStatus && matchSearch;
    });
  }, [proposals, proposalStatusFilter, proposalSearch]);

  // Filtered Invitations with Search & Status Filter
  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      const matchStatus =
        invitationStatusFilter === "ALL" || inv.status === invitationStatusFilter;
      const q = invitationSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        (inv.companyName && inv.companyName.toLowerCase().includes(q)) ||
        (inv.opportunityTitle && inv.opportunityTitle.toLowerCase().includes(q)) ||
        (inv.companyCity && inv.companyCity.toLowerCase().includes(q)) ||
        (inv.message && inv.message.toLowerCase().includes(q));

      return matchStatus && matchSearch;
    });
  }, [invitations, invitationStatusFilter, invitationSearch]);

  // Operational NGO Dashboard Metrics & Helpers
  const inProgressProposals = useMemo(
    () =>
      proposals.filter(
        (p) =>
          p.status === "SUBMITTED" ||
          p.status === "UNDER_REVIEW" ||
          p.status === "REVISION_REQUESTED"
      ),
    [proposals]
  );

  const totalReportsNeedingAction = useMemo(() => {
    return programs.reduce((acc, p) => {
      const revCount =
        p.revisionRequestedReportsCount ??
        (p.lastReportStatus === "REVISION_REQUESTED" ? 1 : 0);
      return acc + revCount;
    }, 0);
  }, [programs]);

  const isProfileIncomplete = useMemo(() => {
    if (!partner) return false;
    return !partner.description || !partner.city || !partner.website || !partner.phone;
  }, [partner]);

  const isNewPartner = useMemo(() => {
    return (
      invitations.length === 0 &&
      proposals.length === 0 &&
      collaborations.length === 0 &&
      programs.length === 0
    );
  }, [invitations.length, proposals.length, collaborations.length, programs.length]);

  const hasActiveInitiatives = useMemo(() => {
    return programs.length > 0 || collaborations.length > 0;
  }, [programs.length, collaborations.length]);

  // Section 3: Prioritas Tindak Lanjut (Max 3 actionable items)
  const prioritizedActionItems = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      subtitle?: string;
      meta?: string;
      badgeLabel: string;
      badgeVariant: "amber" | "rose" | "blue" | "emerald";
      icon: React.ReactNode;
      buttonLabel: string;
      onClick: () => void;
    }> = [];

    // Priority 1: Invitations awaiting response
    if (pendingInvitations.length > 0) {
      const firstInv = pendingInvitations[0];
      items.push({
        id: "invitations-action",
        title: `${pendingInvitations.length} Undangan Kolaborasi Menunggu Respons`,
        subtitle: `Dari ${firstInv.companyName || "Perusahaan Mitra"}${pendingInvitations.length > 1 ? ` dan ${pendingInvitations.length - 1} perusahaan lainnya` : ""
          }`,
        meta: `Diterima ${formatDate(firstInv.createdAt)}`,
        badgeLabel: "Perlu Respons",
        badgeVariant: "amber",
        icon: <Inbox className="w-4 h-4 text-amber-600" />,
        buttonLabel: "Tinjau Undangan",
        onClick: () => setActiveMenu("invitations"),
      });
    }

    // Priority 2: Proposals requiring revision
    const revisionProposals = proposals.filter((p) => p.status === "REVISION_REQUESTED");
    revisionProposals.forEach((prop) => {
      if (items.length < 3) {
        items.push({
          id: `proposal-rev-${prop.id}`,
          title: `Revisi Proposal Diperlukan: "${prop.title}"`,
          subtitle: `Mitra: ${prop.companyName || "Perusahaan Sponsor"}`,
          meta: prop.reviewedAt ? `Diminta ${formatDate(prop.reviewedAt)}` : undefined,
          badgeLabel: "Revisi Diperlukan",
          badgeVariant: "rose",
          icon: <FileText className="w-4 h-4 text-rose-600" />,
          buttonLabel: "Buka Proposal",
          onClick: () => {
            setSelectedProposalForDetail(prop);
            setActiveMenu("proposals");
          },
        });
      }
    });

    // Priority 3: Program reports requiring revision
    const programsNeedingRevision = programs.filter(
      (p) =>
        p.lastReportStatus === "REVISION_REQUESTED" ||
        (p.revisionRequestedReportsCount && p.revisionRequestedReportsCount > 0)
    );
    programsNeedingRevision.forEach((prog) => {
      if (items.length < 3) {
        items.push({
          id: `program-rev-${prog.id}`,
          title: `Laporan Pelaksanaan Perlu Diperbaiki: "${prog.title}"`,
          subtitle: `Mitra: ${prog.companyName || "Perusahaan Sponsor"}`,
          meta: prog.lastReportDate ? `Catatan ${formatDate(prog.lastReportDate)}` : undefined,
          badgeLabel: "Perbaiki Laporan",
          badgeVariant: "rose",
          icon: <AlertCircle className="w-4 h-4 text-rose-600" />,
          buttonLabel: "Perbaiki Laporan",
          onClick: () => {
            setSelectedProgramForDetail(prog);
            setActiveMenu("programs");
          },
        });
      }
    });

    // Priority 4: Upcoming deadlines on in-progress programs
    if (items.length < 3) {
      const now = new Date().getTime();
      const upcomingPrograms = inProgressPrograms
        .filter((p) => {
          if (!p.endDate) return false;
          const end = new Date(p.endDate).getTime();
          const diffDays = (end - now) / (1000 * 60 * 60 * 24);
          return diffDays >= 0 && diffDays <= 14;
        })
        .sort((a, b) => new Date(a.endDate!).getTime() - new Date(b.endDate!).getTime());

      upcomingPrograms.forEach((prog) => {
        if (items.length < 3) {
          items.push({
            id: `program-deadline-${prog.id}`,
            title: `Tenggat Pelaksanaan Mendekati Batas: "${prog.title}"`,
            subtitle: `Mitra: ${prog.companyName || "Perusahaan"}`,
            meta: `Batas akhir: ${formatDate(prog.endDate!)}`,
            badgeLabel: "Mendekati Batas",
            badgeVariant: "amber",
            icon: <Clock className="w-4 h-4 text-amber-600" />,
            buttonLabel: "Lihat Kegiatan",
            onClick: () => {
              setSelectedProgramForDetail(prog);
              setActiveMenu("programs");
            },
          });
        }
      });
    }

    return items.slice(0, 3);
  }, [pendingInvitations, proposals, programs, inProgressPrograms]);

  // Section 4: Latest Open Opportunities (Preview max 2-3)
  const latestOpenOpportunities = useMemo(() => {
    return opportunities
      .filter((o) => o.status === "OPEN" && (!o.deadline || new Date(o.deadline) >= new Date()))
      .slice(0, 3);
  }, [opportunities]);

  const latestOpportunitiesGridClass = useMemo(() => {
    if (latestOpenOpportunities.length === 1) {
      return "grid grid-cols-1 md:grid-cols-2 max-w-3xl gap-5";
    }
    if (latestOpenOpportunities.length === 2) {
      return "grid grid-cols-1 md:grid-cols-2 gap-5";
    }
    return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5";
  }, [latestOpenOpportunities.length]);

  // Section 5: Recent Collaboration Activities (max 3-5 history items)
  const recentCollaborationActivities = useMemo(() => {
    const list: Array<{
      id: string;
      type: "INVITATION" | "PROPOSAL" | "COLLABORATION" | "REPORT";
      title: string;
      organizationOrProgram: string;
      date: string;
      statusBadge: {
        label: string;
        variant: "emerald" | "blue" | "rose" | "amber" | "slate" | "navy";
      };
      icon: React.ReactNode;
      targetMenu: PartnerNavMenu;
    }> = [];

    // Invitations
    invitations.forEach((inv) => {
      const badge =
        inv.status === "ACCEPTED"
          ? { label: "Undangan Diterima", variant: "emerald" as const }
          : inv.status === "DECLINED"
            ? { label: "Undangan Ditolak", variant: "slate" as const }
            : { label: "Undangan Kolaborasi", variant: "amber" as const };

      list.push({
        id: `inv-${inv.id}`,
        type: "INVITATION",
        title: inv.opportunityTitle || "Undangan Kolaborasi CSR",
        organizationOrProgram: inv.companyName || "Perusahaan Mitra",
        date: inv.updatedAt || inv.createdAt,
        statusBadge: badge,
        icon: <Inbox className="w-4 h-4 text-teal-600" />,
        targetMenu: "invitations",
      });
    });

    // Proposals
    proposals.forEach((prop) => {
      let badge: { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "slate" | "navy" } = {
        label: "Proposal Dikirim",
        variant: "blue",
      };
      if (prop.status === "ACCEPTED") badge = { label: "Proposal Diterima", variant: "emerald" as const };
      else if (prop.status === "REVISION_REQUESTED") badge = { label: "Perlu Revisi", variant: "rose" as const };
      else if (prop.status === "REJECTED") badge = { label: "Proposal Ditolak", variant: "slate" as const };
      else if (prop.status === "UNDER_REVIEW") badge = { label: "Dalam Peninjauan", variant: "blue" as const };

      list.push({
        id: `prop-${prop.id}`,
        type: "PROPOSAL",
        title: prop.title,
        organizationOrProgram: prop.companyName || "Perusahaan Sponsor",
        date: prop.reviewedAt || (prop as { updatedAt?: string }).updatedAt || prop.createdAt,
        statusBadge: badge,
        icon: <FileText className="w-4 h-4 text-blue-600" />,
        targetMenu: "proposals",
      });
    });

    // Collaborations
    collaborations.forEach((collab) => {
      const badge =
        collab.status === "AGREED"
          ? { label: "MoU Disepakati", variant: "emerald" as const }
          : collab.status === "NEGOTIATION"
            ? { label: "Tahap Negosiasi MoU", variant: "amber" as const }
            : { label: "Kolaborasi Dibatalkan", variant: "slate" as const };

      list.push({
        id: `collab-${collab.id}`,
        type: "COLLABORATION",
        title: collab.opportunityTitle || collab.proposalTitle || "Kerja Sama CSR",
        organizationOrProgram: collab.companyName || "Perusahaan Sponsor",
        date: collab.agreedAt || collab.updatedAt || collab.createdAt,
        statusBadge: badge,
        icon: <HeartHandshake className="w-4 h-4 text-emerald-600" />,
        targetMenu: "collaborations",
      });
    });

    // Program Reports
    programs
      .filter((p) => p.lastReportDate && p.lastReportStatus)
      .forEach((prog) => {
        let badge: { label: string; variant: "emerald" | "blue" | "rose" | "amber" | "slate" | "navy" } = {
          label: "Laporan Dikirim",
          variant: "blue",
        };
        if (prog.lastReportStatus === "VERIFIED") badge = { label: "Laporan Diverifikasi", variant: "emerald" as const };
        else if (prog.lastReportStatus === "REVISION_REQUESTED") badge = { label: "Laporan Perlu Revisi", variant: "rose" as const };

        // Pastikan tanggal aktivitas riwayat pelaporan tidak melompat ke masa depan jika diinput sebagai target jadwal
        const isFutureReport = new Date(prog.lastReportDate!).getTime() > Date.now();
        const effectiveDate = isFutureReport
          ? prog.updatedAt || prog.createdAt || new Date().toISOString()
          : prog.lastReportDate!;

        list.push({
          id: `prog-report-${prog.id}`,
          type: "REPORT",
          title: `Laporan Progres: ${prog.title}`,
          organizationOrProgram: `Program Lapangan (${prog.companyName || "Mitra"})`,
          date: effectiveDate,
          statusBadge: badge,
          icon: <Activity className="w-4 h-4 text-purple-600" />,
          targetMenu: "programs",
        });
      });

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [invitations, proposals, collaborations, programs]);

  const totalActivityPages = Math.ceil(recentCollaborationActivities.length / ACTIVITIES_PER_PAGE) || 1;
  const currentActivityPage = Math.min(activityPage, totalActivityPages);
  const pagedActivities = useMemo(() => {
    const start = (currentActivityPage - 1) * ACTIVITIES_PER_PAGE;
    return recentCollaborationActivities.slice(start, start + ACTIVITIES_PER_PAGE);
  }, [recentCollaborationActivities, currentActivityPage]);

  const partnerFocus = partner ? FOCUS_AREA_CONFIG[partner.focusArea] : null;

  // Standardized SIPENA Dynamic Breadcrumbs for Partner Dashboard
  const headerBreadcrumbs: BreadcrumbItem[] = useMemo(() => {
    if (selectedOppForProposal) {
      return [
        {
          label: "Dashboard",
          onClick: () => {
            setSelectedOppForProposal(null);
            setSelectedOppForDetail(null);
            setActiveMenu("overview");
          },
        },
        {
          label: "Eksplorasi Peluang",
          onClick: () => {
            setSelectedOppForProposal(null);
            setSelectedOppForDetail(null);
          },
        },
        ...(selectedOppForDetail
          ? [
            {
              label: "Detail Peluang",
              onClick: () => setSelectedOppForProposal(null),
            },
          ]
          : []),
        { label: "Ajukan Proposal CSR" },
      ];
    }
    if (selectedOppForDetail) {
      return [
        {
          label: "Dashboard",
          onClick: () => {
            setSelectedOppForDetail(null);
            setActiveMenu("overview");
          },
        },
        {
          label: "Eksplorasi Peluang",
          onClick: () => setSelectedOppForDetail(null),
        },
        { label: "Detail Peluang" },
      ];
    }
    if (activeMenu === "chat") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "AI CSR Advisor" },
      ];
    }
    if (activeMenu === "explore" && selectedCompanyForDetail) {
      return [
        { label: "Dashboard", onClick: () => { setSelectedCompanyForDetail(null); setActiveMenu("overview"); } },
        { label: "Eksplorasi Peluang", onClick: () => setSelectedCompanyForDetail(null) },
        { label: selectedCompanyForDetail.name },
      ];
    }
    if (activeMenu === "explore") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Eksplorasi Peluang" },
      ];
    }
    if (activeMenu === "invitations") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Undangan Kolaborasi" },
      ];
    }
    if (activeMenu === "proposals") {
      if (selectedProposalForDetail) {
        return [
          { label: "Dashboard", onClick: () => { setSelectedProposalForDetail(null); setActiveMenu("overview"); } },
          { label: "Proposal Saya", onClick: () => setSelectedProposalForDetail(null) },
          { label: "Detail Pengajuan Proposal" },
        ];
      }
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Proposal Saya" },
      ];
    }
    if (activeMenu === "collaborations") {
      if (selectedCollabForDetail) {
        return [
          { label: "Dashboard", onClick: () => { setSelectedCollabForDetail(null); setActiveMenu("overview"); } },
          { label: "Kolaborasi Aktif", onClick: () => setSelectedCollabForDetail(null) },
          { label: "Detail Kesepakatan & MoU" },
        ];
      }
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Kolaborasi Aktif" },
      ];
    }
    if (activeMenu === "conversations") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Pesan & Negosiasi" },
      ];
    }
    if (activeMenu === "programs") {
      if (selectedProgramForDetail) {
        return [
          { label: "Dashboard", onClick: () => { setSelectedProgramForDetail(null); setActiveMenu("overview"); } },
          { label: "Pelaksanaan Program", onClick: () => setSelectedProgramForDetail(null) },
          { label: selectedProgramForDetail.title },
        ];
      }
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Pelaksanaan Program" },
      ];
    }
    if (activeMenu === "analytics") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Laporan & Dampak ESG" },
      ];
    }
    if (activeMenu === "profile") {
      return [
        { label: "Dashboard", onClick: () => setActiveMenu("overview") },
        { label: "Profil Lembaga" },
      ];
    }
    return [{ label: "Dashboard" }, { label: "Ringkasan Aktivitas" }];
  }, [
    activeMenu,
    selectedCompanyForDetail,
    selectedOppForProposal,
    selectedOppForDetail,
    selectedProposalForDetail,
    selectedCollabForDetail,
    selectedProgramForDetail,
  ]);


  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row font-sans ${activeMenu === "chat" || activeMenu === "conversations" ? "h-screen overflow-hidden" : ""}`}>
      {/* 1. Sidebar */}
      <PartnerSidebar
        user={currentUser}
        organizationName={partner?.name || sessionOrgName || undefined}
        activeMenu={activeMenu}
        onSelectMenu={(menu) => handleSelectMenu(menu)}
        counts={{
          invitations: pendingInvitations.length,
          proposals: proposals.length,
          programs: inProgressPrograms.length || programs.length,
        }}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onLogout={handleLogout}
        onOpenProfile={() => setIsUserProfileModalOpen(true)}
      />

      {/* 2. Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 lg:pl-64 ${activeMenu === "chat" || activeMenu === "conversations" ? "h-screen overflow-hidden" : ""}`}>
        {/* Top Header - Standardized SIPENA DashboardHeader */}
        <DashboardHeader
          user={currentUser}
          onOpenProfile={() => setIsUserProfileModalOpen(true)}
          onLogout={handleLogout}
          breadcrumbs={headerBreadcrumbs}
          title={
            selectedOppForProposal
              ? "Ajukan Proposal CSR" :
              selectedOppForDetail
                ? "Detail Peluang CSR" :
                activeMenu === "proposals" && selectedProposalForDetail
                  ? "Detail Pengajuan Proposal" :
                  activeMenu === "programs" && selectedProgramForDetail
                    ? "Monitoring Pelaksanaan Program" :
                    activeMenu === "chat"
                      ? "AI CSR Advisor"
                      : activeMenu === "explore"
                        ? "Eksplorasi Peluang CSR"
                        : activeMenu === "invitations"
                          ? "Undangan Kolaborasi"
                          : activeMenu === "proposals"
                            ? "Pengajuan Proposal"
                            : activeMenu === "collaborations"
                              ? "Kolaborasi & Kontrak MoU"
                              : activeMenu === "conversations"
                                ? "Pesan & Negosiasi"
                                : activeMenu === "programs"
                                  ? "Pelaksanaan Program & Monitoring"
                                  : activeMenu === "analytics"
                                    ? "Laporan & Dampak ESG"
                                    : activeMenu === "profile"
                                      ? "Profil Lembaga"
                                      : "Ringkasan Aktivitas"
          }
          subtitle={
            activeMenu === "programs" && selectedProgramForDetail
              ? `Detail pelaporan lapangan, keuangan, dan evaluasi: ${selectedProgramForDetail.title}`
              : undefined
          }
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onNavigateMenu={handleSelectMenu}
          organizationName={partner?.name}
        />

        {/* Content Body Container with Decorative Background */}
        <div className="relative flex-1 flex flex-col min-w-0 min-h-0 overflow-x-clip">
          {activeMenu === "overview" ? (
            <DashboardHeaderBackdrop />
          ) : (
            activeMenu !== "chat" && activeMenu !== "conversations" && (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 top-0 h-72 sm:h-80 bg-gradient-to-b from-[#EBF3FC]/75 via-[#F4F8FD]/35 to-transparent z-0"
              />
            )
          )}
          {/* Dynamic Subviews Content */}
          <main
            style={
              activeMenu === "chat" || activeMenu === "conversations"
                ? { height: "calc(100vh - 72px)", maxHeight: "calc(100vh - 72px)" }
                : undefined
            }
            className={`relative z-10 w-full mx-auto ${activeMenu === "chat"
              ? "p-4 sm:p-5 lg:p-6 max-w-[1150px] flex-1 flex flex-col min-h-0 overflow-hidden"
              : activeMenu === "conversations"
                ? "p-4 sm:p-5 lg:p-6 max-w-7xl flex-1 flex flex-col min-h-0 overflow-hidden"
                : "p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl"
              }`}
          >
            {selectedOppForProposal ? (
              <SubmitProposalPageView
                opportunity={selectedOppForProposal}
                onBack={() => {
                  setSelectedOppForProposal(null);
                  navigateToSubRoute("/dashboard/explore");
                }}
                onSuccess={() => {
                  setSelectedOppForProposal(null);
                  setSelectedOppForDetail(null);
                  fetchProposals();
                  fetchInvitations();
                  fetchOpportunities();
                  setActiveMenu("proposals");
                }}
              />
            ) : selectedOppForDetail ? (
              <PartnerOpportunityDetailPageView
                opportunity={selectedOppForDetail}
                existingProposal={proposals.find(
                  (p) => p.opportunityId === selectedOppForDetail.id && p.status !== "WITHDRAWN"
                )}
                partnerStatus={partner?.status}
                onBack={() => {
                  setSelectedOppForDetail(null);
                  navigateToSubRoute("/dashboard/explore");
                }}
                onApply={(opp) => {
                  setSelectedOppForProposal(opp);
                  navigateToSubRoute(`/dashboard/explore/${opp.id}/apply`);
                }}
                onViewProposal={(prop) => {
                  setSelectedOppForDetail(null);
                  setSelectedProposalForDetail(prop);
                  navigateToSubRoute(`/dashboard/proposals/${prop.id}`);
                }}
                onViewCompany={(companyId) => handleViewCompanyDetail(companyId)}
              />
            ) : (
              <>
                {/* ========================================================================= */}
                {/* SUBVIEW 1: OVERVIEW (RINGKASAN OPERASIONAL & KOLABORASI) */}
                {/* ========================================================================= */}
                {activeMenu === "overview" && (
                  <PartnerOverviewView
                    user={user}
                    partner={partner}
                    opportunities={opportunities}
                    proposals={proposals}
                    invitations={invitations}
                    collaborations={collaborations}
                    programs={programs}
                    onNavigateMenu={handleSelectMenu}
                    onSelectOppDetail={(opp) => {
                      setSelectedOppForDetail(opp);
                      navigateToSubRoute(`/dashboard/explore/${opp.id}`);
                    }}
                    onSelectProposalDetail={(prop) => {
                      setSelectedProposalForDetail(prop);
                      navigateToSubRoute(`/dashboard/proposals/${prop.id}`);
                    }}
                    onSelectProgramDetail={(prog) => {
                      setSelectedProgramForDetail(prog);
                      navigateToSubRoute(`/dashboard/programs/${prog.id}`);
                    }}
                    onSelectCollabDetail={(collab) => {
                      setSelectedCollabForDetail(collab);
                      navigateToSubRoute(`/dashboard/collaborations/${collab.id}`);
                    }}
                  />
                )}

                {/* SUBVIEW 2: EXPLORE OPPORTUNITIES (KATALOG PELUANG) */}
                {/* ========================================================================= */}
                {activeMenu === "explore" && selectedCompanyForDetail ? (
                  <CompanyFullProfileView
                    company={selectedCompanyForDetail}
                    isOwner={false}
                    onBack={() => setSelectedCompanyForDetail(null)}
                    onApplyOpportunity={(opp) => {
                      setSelectedCompanyForDetail(null);
                      setSelectedOppForProposal(opp);
                    }}
                  />
                ) : activeMenu === "explore" && (
                  <div className="space-y-6">

                    {/* ========================================================================= */}
                    {/* 1. Page Header: Eksplorasi Peluang CSR (Clean, Sederhana, Sejajar) */}
                    {/* ========================================================================= */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Katalog Inisiatif
                          </span>
                        </div>

                        <h1
                          className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          Eksplorasi Peluang CSR
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600">
                          Temukan inisiatif CSR perusahaan yang terbuka dan ajukan proposal sesuai kapasitas lembaga Anda.
                        </p>
                      </div>

                      {/* Sisi Kanan: Ringkasan Inisiatif (Sederhana, Bersih & Tanpa Tombol Refresh Duplikat) */}
                      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                        <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E8EA] text-xs font-semibold text-[#181343] shadow-2xs flex items-center gap-1.5">
                          <span className="font-bold text-[#009E75]">{filteredOpportunities.length}</span>
                          <span>Peluang Ditemukan</span>
                        </div>
                      </div>
                    </div>

                    {/* 2. Sederhanakan Filter: Search Bar Full Width & Dropdown Kategori + Lokasi */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E8EA] shadow-2xs space-y-3">
                      {/* Search Bar Full Width */}
                      <div className="relative w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#787680] pointer-events-none" />
                        <input
                          type="text"
                          value={exploreSearch}
                          onChange={(e) => setExploreSearch(e.target.value)}
                          placeholder="Cari berdasarkan judul inisiatif, nama perusahaan, atau target kota..."
                          className="w-full bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#1A1C1D] placeholder:text-[#9A98A6] outline-none transition-colors focus:bg-white focus:border-[#181343]/40 focus:ring-2 focus:ring-[#181343]/8 shadow-2xs"
                        />
                        {exploreSearch && (
                          <button
                            type="button"
                            onClick={() => setExploreSearch("")}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                            title="Hapus pencarian"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Filter Controls Row */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2.5 flex-1">
                          {/* Dropdown Bidang Fokus CSR */}
                          <div className="relative min-w-[200px] flex-1 sm:flex-none">
                            <select
                              value={exploreFocusFilter}
                              onChange={(e) => setExploreFocusFilter(e.target.value)}
                              className="w-full sm:w-auto min-w-[210px] h-10 text-xs rounded-xl border border-[#E8E8EA] bg-[#F9F9FB] hover:bg-white font-semibold text-[#181343] px-3.5 outline-none focus:ring-2 focus:ring-[#181343]/10 focus:border-[#181343]/40 transition cursor-pointer shadow-2xs"
                            >
                              <option value="ALL">Semua Bidang Fokus CSR</option>
                              {csrFocusAreaEnum.map((focus) => {
                                const cfg = FOCUS_AREA_CONFIG[focus];
                                return (
                                  <option key={focus} value={focus}>
                                    {cfg?.label || focus}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          {/* Dropdown Lokasi Wilayah */}
                          {availableLocations.length > 0 && (
                            <div className="relative min-w-[180px] flex-1 sm:flex-none">
                              <select
                                value={exploreLocationFilter}
                                onChange={(e) => setExploreLocationFilter(e.target.value)}
                                className="w-full sm:w-auto min-w-[190px] h-10 text-xs rounded-xl border border-[#E8E8EA] bg-[#F9F9FB] hover:bg-white font-semibold text-[#0A2558] px-3.5 outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] transition cursor-pointer shadow-2xs"
                              >
                                <option value="ALL">Semua Lokasi Sasaran</option>
                                {availableLocations.map((loc) => (
                                  <option key={loc} value={loc}>
                                    {loc}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {/* Dropdown Status Peluang */}
                          <div className="relative min-w-[170px] flex-1 sm:flex-none">
                            <select
                              value={exploreStatusFilter}
                              onChange={(e) => setExploreStatusFilter(e.target.value)}
                              className="w-full sm:w-auto min-w-[175px] h-10 text-xs rounded-xl border border-[#E8E8EA] bg-[#F9F9FB] hover:bg-white font-semibold text-[#0A2558] px-3.5 outline-none focus:ring-2 focus:ring-[#10519B]/20 focus:border-[#10519B] transition cursor-pointer shadow-2xs"
                            >
                              <option value="ALL">Semua Status Peluang</option>
                              <option value="OPEN">Peluang Terbuka</option>
                              <option value="CLOSING_SOON">Segera Ditutup (&le; 7 Hari)</option>
                              <option value="CLOSED">Ditutup / Berakhir</option>
                            </select>
                          </div>

                          {/* Tombol Reset jika filter aktif */}
                          {isAnyExploreFilterActive && (
                            <button
                              type="button"
                              onClick={handleResetExploreFilters}
                              className="h-10 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                              title="Reset semua filter"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reset</span>
                            </button>
                          )}
                        </div>

                        {/* Keterangan Status Filter Aktual */}
                        <div className="text-xs text-[#787680] font-medium self-start sm:self-center shrink-0">
                          Menampilkan <span className="font-bold text-[#181343]">{filteredOpportunities.length}</span> dari {opportunities.length} peluang
                        </div>
                      </div>
                    </div>

                    {/* Opportunities Grid: Responsive, Proporsional & Hierarki Rapi */}
                    {isLoadingOpportunities ? (
                      <CardGridSkeleton count={3} />
                    ) : filteredOpportunities.length === 0 ? (
                      <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-[#E8E8EA] p-8 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#F9F9FB] border border-[#E8E8EA] flex items-center justify-center text-[#787680] mx-auto">
                          <Compass className="w-6 h-6 text-[#787680]" />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Tidak Ada Peluang Ditemukan</h4>
                        <p className="text-xs text-[#787680] max-w-sm mx-auto">
                          Coba ubah kata kunci pencarian atau sesuaikan filter fokus kategori & lokasi untuk melihat seluruh inisiatif terbuka.
                        </p>
                        {isAnyExploreFilterActive && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleResetExploreFilters}
                            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                            className="mt-2 text-xs font-semibold text-slate-700"
                          >
                            Reset Semua Filter
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className={exploreGridClass}>
                        {filteredOpportunities.map((opp) => {
                          const existingProposal = proposals.find((p) => p.opportunityId === opp.id);
                          return (
                            <OpportunityCard
                              key={opp.id}
                              opp={opp}
                              existingProposal={existingProposal}
                              onSelectDetail={(selectedOpp) => {
                                setSelectedOppForDetail(selectedOpp);
                                navigateToSubRoute(`/dashboard/explore/${selectedOpp.id}`);
                              }}
                              onSelectProposal={(selectedOpp) => {
                                setSelectedOppForProposal(selectedOpp);
                                navigateToSubRoute(`/dashboard/explore/${selectedOpp.id}/apply`);
                              }}
                              onSelectExistingProposal={(prop) => {
                                setSelectedProposalForDetail(prop);
                                navigateToSubRoute(`/dashboard/proposals/${prop.id}`);
                              }}
                              onViewCompany={handleViewCompanyDetail}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW 3: INVITATIONS (UNDANGAN KOLABORASI) */}
                {/* ========================================================================= */}
                {activeMenu === "invitations" && (
                  <div className="space-y-6">
                    {/* Header Undangan */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
                      <div className="space-y-1">
                        <h1
                          className="text-2xl sm:text-3xl font-extrabold text-[#0A2558] tracking-tight"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          Undangan Kolaborasi dari Perusahaan
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600">
                          Pusat pengelolaan undangan kerja sama langsung dari perusahaan kepada organisasi mitra.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                        <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E8EA] text-xs font-semibold text-[#0A2558] shadow-2xs flex items-center gap-1.5">
                          <span>Total</span>
                          <span className="font-bold text-[#10519B]">{invitations.length}</span>
                          <span>Undangan</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRefreshAll}
                          className="p-2.5 rounded-xl border border-[#E8E8EA] bg-white hover:bg-slate-50 text-slate-500 hover:text-[#0A2558] transition-colors cursor-pointer shadow-2xs"
                          title="Segarkan undangan"
                        >
                          <RefreshCw className={`w-4 h-4 ${isLoadingInvitations ? "animate-spin text-[#10519B]" : ""}`} />
                        </button>
                      </div>
                    </div>

                    {/* Filter & Search Bar Undangan */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E8EA] shadow-2xs space-y-3">
                      <div className="relative w-full">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          value={invitationSearch}
                          onChange={(e) => setInvitationSearch(e.target.value)}
                          placeholder="Cari undangan berdasarkan nama perusahaan, judul inisiatif, atau wilayah..."
                          className="w-full bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:bg-white focus:border-[#10519B] focus:ring-2 focus:ring-[#10519B]/10 shadow-2xs"
                        />
                        {invitationSearch && (
                          <button
                            type="button"
                            onClick={() => setInvitationSearch("")}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                            title="Hapus pencarian"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Status Tabs */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 text-xs">
                        {[
                          { key: "ALL", label: `Semua (${invitations.length})` },
                          {
                            key: "INVITED",
                            label: `Menunggu Respons (${invitations.filter((i) => i.status === "INVITED").length})`,
                          },
                          {
                            key: "ACCEPTED",
                            label: `Diterima (${invitations.filter((i) => i.status === "ACCEPTED").length})`,
                          },
                          {
                            key: "DECLINED",
                            label: `Ditolak (${invitations.filter((i) => i.status === "DECLINED").length})`,
                          },
                          {
                            key: "OVERDUE",
                            label: `Kedaluwarsa (${invitations.filter((i) => i.status === "OVERDUE").length})`,
                          },
                        ].map((tab) => {
                          const isSelected = invitationStatusFilter === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => setInvitationStatusFilter(tab.key)}
                              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer text-xs ${
                                isSelected
                                  ? "bg-[#10519B] text-white shadow-2xs"
                                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-[#E8E8EA]"
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {isLoadingInvitations ? (
                      <CardGridSkeleton count={2} />
                    ) : filteredInvitations.length === 0 ? (
                      <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-3">
                        <Inbox className="w-12 h-12 text-slate-300 mx-auto" />
                        <h4 className="font-bold text-slate-700 text-sm">Tidak Ada Undangan yang Sesuai</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          {invitationSearch || invitationStatusFilter !== "ALL"
                            ? "Coba sesuaikan kata kunci pencarian atau ubah tab status filter."
                            : "Ketika perusahaan mengundang organisasi Anda, undangannya akan tercatat di sini."}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredInvitations.map((inv) => {
                          const statusCfg = INVITATION_STATUS_CONFIG[inv.status] || {
                            label: inv.status,
                            variant: "slate" as const,
                          };
                          const isPending = inv.status === "INVITED";
                          const isAccepted = inv.status === "ACCEPTED";
                          const isDeclined = inv.status === "DECLINED";
                          const isOverdue = inv.status === "OVERDUE";
                          const oppMatch = opportunities.find((o) => o.id === inv.opportunityId);
                          const focusArea = (inv.opportunityFocusArea || oppMatch?.focusArea) as CsrFocusArea | undefined;
                          const focusConfig = focusArea ? FOCUS_AREA_CONFIG[focusArea] : null;

                          return (
                            <div
                              key={inv.id}
                              className={`bg-white p-5 sm:p-6 rounded-2xl border transition-all space-y-4 shadow-xs ${
                                isDeclined || isOverdue
                                  ? "border-slate-200/80 bg-slate-50/50"
                                  : "border-slate-200/90 hover:border-[#10519B]/30"
                              }`}
                            >
                              {/* 1. Header: Profil Perusahaan Pengundang & Badge Status */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  {inv.companyLogo ? (
                                    <img
                                      src={inv.companyLogo}
                                      alt={inv.companyName || "Perusahaan"}
                                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-xl bg-[#0A2558] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                                      {(inv.companyName || "P").trim().charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="font-bold text-sm text-[#0A2558] truncate">
                                        {inv.companyName || "Perusahaan Sponsor"}
                                      </span>
                                      {inv.companyCity && (
                                        <span className="text-xs text-slate-500">
                                          • {inv.companyCity}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      Undangan kolaborasi resmi • Diterima pada {formatDate(inv.createdAt)}
                                    </p>
                                  </div>
                                </div>

                                <div className="shrink-0 self-start sm:self-auto">
                                  <Badge variant={statusCfg.variant} size="sm" hasDot>
                                    {statusCfg.label}
                                  </Badge>
                                </div>
                              </div>

                              {/* 2. Judul Inisiatif & Tag Kategori */}
                              <div className="space-y-1.5 pt-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {focusConfig && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#EDF6FF] text-[#10519B] border border-[#DBEAFE]">
                                      {focusConfig.label}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                                    Peluang Kemitraan Langsung
                                  </span>
                                </div>
                                <h3 className="text-base sm:text-lg font-bold text-[#0A2558] tracking-tight leading-snug">
                                  {inv.opportunityTitle}
                                </h3>
                              </div>

                              {/* 3. Pesan Undangan dari Perusahaan (Pratinjau Ringkas) */}
                              {inv.message && (
                                <div className="relative pl-3.5 border-l-2 border-[#10519B]/40 py-2.5 bg-slate-50/70 rounded-r-xl pr-3.5">
                                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-normal whitespace-pre-line line-clamp-3">
                                    {inv.message.replace(/\n{2,}/g, "\n")}
                                  </p>
                                </div>
                              )}

                              {/* 4. Riwayat Respons Organisasi (Jika sudah pernah dijawab) */}
                              {inv.responseMessage && (
                                <div className="p-3.5 rounded-xl border bg-slate-50/80 border-slate-200/80 space-y-1 text-xs">
                                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                                    <span className="flex items-center gap-1 text-[#10519B]">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Naskah Respons Resmi Terkirim</span>
                                    </span>
                                    {inv.respondedAt && (
                                      <span>{formatDate(inv.respondedAt)}</span>
                                    )}
                                  </div>
                                  <p className="text-slate-700 leading-relaxed italic whitespace-pre-line">
                                    "{inv.responseMessage}"
                                  </p>
                                </div>
                              )}

                              {/* 5. Bar Metrik & Tombol Aksi Respons */}
                              <div className="pt-3 border-t border-slate-100 space-y-3">
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                                  <div className="flex items-center gap-1.5 text-slate-600">
                                    <Wallet className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
                                    <span className="text-slate-500">Alokasi Pagu:</span>
                                    <span className="font-bold text-[#0A2558]">
                                      {formatRupiah(inv.opportunityBudget)}
                                    </span>
                                  </div>
                                  {inv.responseDeadline && (
                                    <div className="flex items-center gap-1.5 text-amber-800 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                      <span>Batas Respons:</span>
                                      <span className="font-bold">
                                        {formatDate(inv.responseDeadline)}
                                      </span>
                                    </div>
                                  )}
                                  {inv.opportunityDeadline && (
                                    <div className="flex items-center gap-1.5 text-slate-600">
                                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                      <span className="text-slate-500">Batas Pengajuan:</span>
                                      <span className="font-semibold text-slate-800">
                                        {formatDate(inv.opportunityDeadline)}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                {/* Baris Tombol Informasi (Kiri) & Tombol Aksi (Kanan) */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100/80">
                                  <div className="flex flex-wrap items-center gap-2.5">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-xs font-semibold text-slate-700 hover:bg-slate-50 border-slate-200 rounded-xl cursor-pointer"
                                      onClick={() => {
                                        setSelectedInvitationForDetail(inv);
                                        setIsInvitationDetailModalOpen(true);
                                      }}
                                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                                    >
                                      Detail Penawaran
                                    </Button>

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-xs font-semibold text-[#10519B] hover:bg-[#EDF6FF] border-[#CBE7FD] rounded-xl cursor-pointer"
                                      onClick={() => handleOpenOpportunityDetailFromInvitation(inv)}
                                      leftIcon={<FileText className="w-3.5 h-3.5 text-[#10519B]" />}
                                    >
                                      Detail Peluang
                                    </Button>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">

                                  {isPending ? (
                                    <>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-xs font-semibold text-rose-700 hover:bg-rose-50 border-rose-200 rounded-xl transition-colors cursor-pointer"
                                        onClick={() => {
                                          setSelectedInvitationForRespond(inv);
                                          setInvitationResponseType("DECLINED");
                                          setIsRespondModalOpen(true);
                                        }}
                                      >
                                        Tolak
                                      </Button>
                                      <Button
                                        variant="primary"
                                        size="sm"
                                        className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                                        onClick={() => {
                                          setSelectedInvitationForRespond(inv);
                                          setInvitationResponseType("ACCEPTED");
                                          setIsRespondModalOpen(true);
                                        }}
                                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                                      >
                                        Terima Undangan
                                      </Button>
                                    </>
                                  ) : isDeclined ? (
                                    <span className="text-xs text-rose-700 font-medium">
                                      Undangan ditolak pada {formatDate(inv.respondedAt || inv.updatedAt || inv.createdAt)}
                                    </span>
                                  ) : isOverdue ? (
                                    <span className="text-xs text-rose-700 font-semibold">
                                      Undangan kedaluwarsa (Overdue){inv.responseDeadline ? ` pada ${formatDate(inv.responseDeadline)}` : ""}
                                    </span>
                                  ) : (
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs"
                                      onClick={() => {
                                        if (oppMatch) {
                                          setSelectedOppForProposal(oppMatch);
                                        } else {
                                          setSelectedOppForProposal({
                                            id: inv.opportunityId,
                                            companyId: inv.companyId,
                                            title: inv.opportunityTitle || "Peluang CSR",
                                            description: inv.opportunityDescription || "",
                                            focusArea: (inv.opportunityFocusArea as any) || "LAINNYA",
                                            estimatedBudget: inv.opportunityBudget,
                                            status: "OPEN",
                                            companyName: inv.companyName,
                                            createdAt: inv.createdAt,
                                          });
                                        }
                                      }}
                                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                                    >
                                      Buat / Buka Proposal
                                    </Button>
                                  )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW 4: PROPOSALS (PROPOSAL SAYA) */}
                {/* ========================================================================= */}
                {activeMenu === "proposals" && (
                  selectedProposalForDetail ? (
                    <PartnerProposalDetailFullPageView
                      proposal={selectedProposalForDetail}
                      onBack={() => {
                        setSelectedProposalForDetail(null);
                        navigateToSubRoute("/dashboard/proposals");
                      }}
                      onSuccess={() => {
                        fetchProposals();
                      }}
                      onNavigateToCollaborations={() => {
                        setSelectedProposalForDetail(null);
                        setActiveMenu("collaborations");
                      }}
                    />
                  ) : (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
                        <div className="space-y-1">
                          <h1
                            className="text-2xl sm:text-3xl font-extrabold text-[#0A2558] tracking-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            Daftar Proposal Inisiatif Saya
                          </h1>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Riwayat seluruh usulan kegiatan yang diajukan beserta status peninjauan resmi dari perusahaan mitra.
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-[#10519B] hover:bg-[#0C3D75] text-white text-xs font-bold rounded-xl shadow-xs"
                            leftIcon={<Compass className="w-3.5 h-3.5" />}
                            onClick={() => setActiveMenu("explore")}
                          >
                            Cari Peluang Baru
                          </Button>
                          <button
                            type="button"
                            onClick={handleRefreshAll}
                            className="p-2.5 rounded-xl border border-[#E8E8EA] bg-white hover:bg-slate-50 text-slate-500 hover:text-[#0A2558] transition-colors cursor-pointer shadow-2xs"
                            title="Segarkan proposal"
                          >
                            <RefreshCw className={`w-4 h-4 ${isLoadingProposals ? "animate-spin text-[#10519B]" : ""}`} />
                          </button>
                        </div>
                      </div>

                      {/* Search Bar & Status Filter */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E8EA] shadow-2xs space-y-3">
                        <div className="relative w-full">
                          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            value={proposalSearch}
                            onChange={(e) => setProposalSearch(e.target.value)}
                            placeholder="Cari proposal berdasarkan nama program, perusahaan tujuan, atau kata kunci..."
                            className="w-full bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:bg-white focus:border-[#10519B] focus:ring-2 focus:ring-[#10519B]/10 shadow-2xs"
                          />
                          {proposalSearch && (
                            <button
                              type="button"
                              onClick={() => setProposalSearch("")}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                              title="Hapus pencarian"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Status Filter Chips */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                          {["ALL", "SUBMITTED", "UNDER_REVIEW", "REVISION_REQUESTED", "ACCEPTED", "REJECTED", "WITHDRAWN"].map(
                            (st) => {
                              const isSelected = proposalStatusFilter === st;
                              const label =
                                st === "ALL"
                                  ? `Semua (${proposals.length})`
                                  : (PROPOSAL_STATUS_CONFIG as Record<string, { label: string }>)[st]?.label || st;
                              return (
                                <button
                                  key={st}
                                  onClick={() => setProposalStatusFilter(st)}
                                  className={`px-3.5 py-1.5 rounded-xl font-bold transition shrink-0 cursor-pointer text-xs ${
                                    isSelected
                                      ? "bg-[#10519B] text-white shadow-2xs"
                                      : "bg-slate-50 text-slate-600 border border-[#E8E8EA] hover:bg-slate-100"
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {/* Proposals List */}
                      {isLoadingProposals ? (
                        <CardGridSkeleton count={3} />
                      ) : filteredProposals.length === 0 ? (
                        <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-3">
                          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
                          <h4 className="font-bold text-slate-700 text-sm">Tidak Ada Proposal Ditemukan</h4>
                          <p className="text-xs text-slate-400 max-w-sm mx-auto">
                            {proposalSearch || proposalStatusFilter !== "ALL"
                              ? "Coba sesuaikan kata kunci pencarian atau pilih filter status lainnya."
                              : "Kunjungi katalog peluang CSR dan ajukan proposal penawaran kegiatan sosial pertama Anda."}
                          </p>
                          <Button
                            variant="primary"
                            size="sm"
                            className="text-xs mt-2 bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl"
                            onClick={() => setActiveMenu("explore")}
                          >
                            Buka Katalog Peluang
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {filteredProposals.map((prop) => {
                            const statusCfg = PROPOSAL_STATUS_CONFIG[prop.status] || {
                              label: prop.status,
                              variant: "slate" as const,
                            };
                            return (
                              <div
                                key={prop.id}
                                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:border-[#10519B]/30 hover:shadow-xs transition-all space-y-4"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="space-y-1 flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <Badge variant={statusCfg.variant} size="sm" hasDot>
                                        {statusCfg.label}
                                      </Badge>
                                      {prop.status === "REVISION_REQUESTED" && (
                                        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 font-bold px-2.5 py-0.5 rounded-full">
                                          Perlu Penyesuaian
                                        </span>
                                      )}
                                      <span className="text-[11px] text-slate-400">
                                        Diajukan pada {formatDate(prop.createdAt)}
                                      </span>
                                    </div>

                                    <h3
                                      onClick={() => {
                                        setSelectedProposalForDetail(prop);
                                        navigateToSubRoute(`/dashboard/proposals/${prop.id}`);
                                      }}
                                      className="font-extrabold text-[#0A2558] text-base hover:text-[#10519B] transition cursor-pointer truncate"
                                    >
                                      {cleanProposalTitle(prop.title)}
                                    </h3>

                                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                                      <div className="flex items-center gap-1.5 font-medium text-slate-700">
                                        <Building2 className="w-3.5 h-3.5 text-[#10519B]" />
                                        <span className="truncate">{prop.companyName || "Perusahaan CSR"}</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <Compass className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="truncate">{prop.opportunityTitle}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0 self-start sm:self-auto">
                                    <span className="text-[11px] text-slate-400 block font-medium">
                                      Alokasi Usulan
                                    </span>
                                    <span className="text-base font-extrabold text-[#0A2558] tabular-nums">
                                      {formatRupiah(prop.proposedBudget)}
                                    </span>
                                  </div>
                                </div>

                                {/* Revision Note Callout */}
                                {prop.status === "REVISION_REQUESTED" && (
                                  <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-2">
                                    <div className="flex items-center justify-between font-bold text-amber-900">
                                      <span className="flex items-center gap-1.5">
                                        <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                                        <span>Catatan Evaluasi / Permintaan Revisi:</span>
                                      </span>
                                    </div>
                                    {prop.feedback && (
                                      <p className="italic leading-relaxed">"{prop.feedback}"</p>
                                    )}
                                  </div>
                                )}

                                {/* Approved Callout (Biru Kalem) */}
                                {prop.status === "ACCEPTED" && (
                                  <div className="p-3.5 rounded-xl bg-[#EDF6FF] border border-[#BFDBFE] text-xs text-[#0A2558] flex items-center gap-2.5">
                                    <CheckCircle2 className="w-4 h-4 text-[#10519B] shrink-0" />
                                    <span className="font-semibold text-[#0A2558] leading-relaxed">
                                      Proposal disetujui! Inisiatif telah masuk ke tahap penyusunan kesepakatan &amp; MoU.
                                    </span>
                                  </div>
                                )}

                                {/* Rejected Callout */}
                                {prop.status === "REJECTED" && (
                                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
                                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                    <span>
                                      Proposal belum disetujui perusahaan{prop.feedback ? `: "${prop.feedback}"` : "."}
                                    </span>
                                  </div>
                                )}

                                {/* Action Buttons Footer: Rapi, Berdampingan & Tidak Numpuk */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                                  <span className="text-[11px] text-slate-400 order-2 sm:order-1">
                                    Pembaruan terakhir: {formatDate(prop.updatedAt || prop.createdAt)}
                                  </span>

                                  <div className="flex items-center gap-2 self-end sm:self-auto order-1 sm:order-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="text-xs font-semibold text-slate-700 hover:bg-slate-50 border-slate-200 rounded-xl"
                                      onClick={() => {
                                        setSelectedProposalForDetail(prop);
                                        navigateToSubRoute(`/dashboard/proposals/${prop.id}`);
                                      }}
                                      rightIcon={<ArrowRight className="w-3.5 h-3.5 text-slate-400" />}
                                    >
                                      Lihat Detail Proposal
                                    </Button>

                                    {prop.status === "REVISION_REQUESTED" && (
                                      <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() => {
                                          setProposalForEdit(prop);
                                          setIsEditProposalModalOpen(true);
                                        }}
                                        className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-3.5 py-2"
                                      >
                                        Perbaiki Proposal
                                      </Button>
                                    )}

                                    {prop.status === "ACCEPTED" && (
                                      <Button
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() => setActiveMenu("collaborations")}
                                        className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-3.5 py-2 shadow-2xs"
                                      >
                                        Buka Kolaborasi &amp; MoU
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW 5: COLLABORATIONS (KOLABORASI & KONTRAK MOU) */}
                {/* ========================================================================= */}
                {activeMenu === "collaborations" && (
                  selectedCollabForDetail ? (
                    <PartnerCollaborationDetailFullPageView
                      collaboration={selectedCollabForDetail}
                      onBack={() => {
                        setSelectedCollabForDetail(null);
                        navigateToSubRoute("/dashboard/collaborations");
                      }}
                      onSuccess={() => {
                        fetchCollaborations();
                        fetchPrograms();
                      }}
                      onOpenChat={(collabId) => {
                        setSelectedCollabForDetail(null);
                        setActiveCollaborationChatId(collabId);
                        setActiveMenu("conversations");
                      }}
                      onNavigateToPrograms={() => {
                        setSelectedCollabForDetail(null);
                        setActiveMenu("programs");
                      }}
                    />
                  ) : (
                    <div className="space-y-6">
                      {/* Header Kolaborasi Aktif */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
                        <div className="space-y-1">
                          <h1
                            className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            Kolaborasi Aktif &amp; Kesepakatan MoU
                          </h1>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Daftar resmi kesepakatan program CSR yang disetujui bersama perusahaan sponsor.
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={handleRefreshAll}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-xs"
                            title="Segarkan daftar kolaborasi"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCollaborations ? "animate-spin text-[#009E75]" : "text-slate-500"}`} />
                            <span>Segarkan</span>
                          </button>
                        </div>
                      </div>

                      {/* Summary Metrics (4 Kartu Simetris Bersih) */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 p-4 sm:p-5 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 space-y-1">
                          <span className="text-xs font-semibold text-blue-50/95 block">
                            Total Kolaborasi
                          </span>
                          <div className="text-xl sm:text-2xl font-black text-white tracking-tight tabular-nums drop-shadow-2xs">
                            {collaborations.length}
                          </div>
                          <span className="text-[11px] text-blue-100/90 font-medium block">Kesepakatan tercatat</span>
                        </div>

                        <div className="rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 p-4 sm:p-5 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 space-y-1">
                          <span className="text-xs font-semibold text-blue-50/95 block">
                            Tahap Negosiasi
                          </span>
                          <div className="text-xl sm:text-2xl font-black text-white tracking-tight tabular-nums drop-shadow-2xs">
                            {negotiatingCollabs.length}
                          </div>
                          <span className="text-[11px] text-blue-100/90 font-medium block">Finalisasi berkas legal &amp; RAB</span>
                        </div>

                        <div className="rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 p-4 sm:p-5 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 space-y-1">
                          <span className="text-xs font-semibold text-blue-50/95 block">
                            MoU Disahkan
                          </span>
                          <div className="text-xl sm:text-2xl font-black text-white tracking-tight tabular-nums drop-shadow-2xs">
                            {agreedCollabs.length}
                          </div>
                          <span className="text-[11px] text-blue-100/90 font-medium block">Siap dieksekusi di lapangan</span>
                        </div>

                        <div className="rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 p-4 sm:p-5 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 space-y-1">
                          <span className="text-xs font-semibold text-blue-50/95 block">
                            Komitmen Anggaran
                          </span>
                          <div className="text-xl sm:text-2xl font-black text-white tracking-tight tabular-nums truncate drop-shadow-2xs">
                            {formatRupiah(totalAgreedCollabBudget)}
                          </div>
                          <span className="text-[11px] text-blue-100/90 font-medium block">Pagu definitif disetujui</span>
                        </div>
                      </div>

                      {/* Filter & Pencarian */}
                      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E5E7EB] shadow-xs space-y-3">
                        <div className="relative flex-1">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={collabSearch}
                            onChange={(e) => setCollabSearch(e.target.value)}
                            placeholder="Cari berdasarkan nama perusahaan, inisiatif CSR, atau proposal..."
                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E5E7EB] text-xs focus:border-[#181343] focus:ring-1 focus:ring-[#181343] focus:outline-hidden transition bg-white"
                          />
                        </div>

                        {/* Filter Status Chips */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
                          {[
                            { key: "ALL", label: `Semua (${collaborations.length})` },
                            { key: "NEGOTIATION", label: `Tahap Negosiasi (${negotiatingCollabs.length})` },
                            { key: "AGREED", label: `MoU Disahkan (${agreedCollabs.length})` },
                            { key: "CANCELLED", label: "Dibatalkan" },
                          ].map((tab) => {
                            const isSelected = collabStatusFilter === tab.key;
                            return (
                              <button
                                key={tab.key}
                                type="button"
                                onClick={() => setCollabStatusFilter(tab.key)}
                                className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer text-xs ${isSelected
                                  ? "bg-[#181343] text-white shadow-2xs"
                                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-[#E5E7EB]"
                                  }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Daftar Kontrak Kolaborasi */}
                      {isLoadingCollaborations ? (
                        <CardGridSkeleton count={3} />
                      ) : filteredCollaborations.length === 0 ? (
                        <div className="py-16 text-center bg-white rounded-2xl border border-[#E5E7EB] p-8 space-y-4 shadow-xs">
                          <div className="w-12 h-12 rounded-xl bg-slate-50 text-[#181343] border border-slate-200/80 flex items-center justify-center mx-auto">
                            <HeartHandshake className="w-6 h-6 text-slate-600" />
                          </div>
                          <div className="max-w-md mx-auto space-y-1">
                            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                              {collaborations.length === 0
                                ? "Belum Ada Kontrak Kolaborasi Aktif"
                                : "Tidak Ada Kolaborasi yang Sesuai"}
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              {collaborations.length === 0
                                ? "Saat proposal inisiatif Anda disetujui oleh pihak perusahaan, usulan tersebut akan otomatis tercatat sebagai kontrak kolaborasi untuk difinalisasi MoU-nya."
                                : "Coba ubah kata kunci pencarian atau pilih filter status lainnya."}
                            </p>
                          </div>
                          {collaborations.length === 0 ? (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setActiveMenu("proposals")}
                              rightIcon={<ArrowRight className="w-4 h-4" />}
                              className="font-semibold text-xs py-2 px-4 rounded-xl"
                            >
                              Buka Proposal Saya
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setCollabSearch("");
                                setCollabStatusFilter("ALL");
                              }}
                              className="text-xs font-semibold rounded-xl"
                            >
                              Reset Filter
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {filteredCollaborations.map((collab) => {
                            const statusConfig =
                              COLLABORATION_STATUS_CONFIG[collab.status] || {
                                label: collab.status,
                                variant: "slate",
                              };
                            const linkedProgram = programs.find((p) => p.collaborationId === collab.id);

                            return (
                              <div
                                key={collab.id}
                                className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#10519B]/30 hover:shadow-xs transition-all space-y-4"
                              >
                                {/* Header: Profil Perusahaan Mitra + Status Badge */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center font-bold text-[#0A2558] text-sm overflow-hidden shrink-0">
                                      {collab.companyLogo ? (
                                        <img
                                          src={collab.companyLogo}
                                          alt={collab.companyName || "Perusahaan"}
                                          className="w-full h-full object-contain p-1"
                                        />
                                      ) : (
                                        (collab.companyName || "C").substring(0, 2).toUpperCase()
                                      )}
                                    </div>
                                    <div className="min-w-0 space-y-0.5">
                                      <div className="flex items-center gap-2">
                                        <h4 className="font-bold text-[#0A2558] text-sm truncate">
                                          {collab.companyName || "Perusahaan Sponsor"}
                                        </h4>
                                        {collab.companyCity && (
                                          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                                            <MapPin className="w-3 h-3 text-slate-400" />
                                            {collab.companyCity}
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-xs text-slate-400 block">
                                        Dibuat: {formatDate(collab.createdAt)}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <Badge variant={statusConfig.variant} size="md" hasDot>
                                      {statusConfig.label}
                                    </Badge>
                                  </div>
                                </div>

                                {/* Judul Program Kerja Sama */}
                                <div>
                                  <h3
                                    className="text-base font-bold text-[#0A2558] leading-snug"
                                    title={cleanProposalTitle(collab.proposalTitle) || collab.opportunityTitle || "Program Kerjasama CSR"}
                                  >
                                    {cleanProposalTitle(collab.proposalTitle) || collab.opportunityTitle || "Program Kerjasama CSR"}
                                  </h3>
                                </div>

                                {/* Real Progres Tahapan Pelaksanaan jika terhubung dengan program */}
                                {linkedProgram && (
                                  <div className="p-3.5 rounded-xl bg-[#EDF6FF]/60 border border-[#DBEAFE] space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-[#0A2558] flex items-center gap-1.5">
                                        <Activity className="w-3.5 h-3.5 text-[#10519B]" />
                                        <span>Progres Riil Pelaksanaan Lapangan</span>
                                      </span>
                                      <span className="font-extrabold text-[#10519B] tabular-nums">
                                        {linkedProgram.activityProgressPercent ?? 0}% Selesai
                                      </span>
                                    </div>
                                    <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
                                      <div
                                        className="bg-[#10519B] h-full rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(linkedProgram.activityProgressPercent ?? 0, 100)}%` }}
                                      />
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                                      <span>
                                        Tahapan: <strong>{linkedProgram.completedActivitiesCount ?? 0}</strong> dari {linkedProgram.totalActivitiesCount ?? 0} tahapan selesai
                                      </span>
                                      {linkedProgram.pendingVerificationCount ? (
                                        <span className="text-amber-700 font-semibold">
                                          {linkedProgram.pendingVerificationCount} laporan menunggu verifikasi
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                )}

                                {/* Bar Parameter Kolaborasi (Grid 4 Kolom) */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                                  <div className="space-y-0.5">
                                    <span className="text-[11px] text-slate-500 font-medium">Anggaran Disepakati</span>
                                    <div className="text-sm font-bold text-[#0A2558] tabular-nums">
                                      {formatRupiah(collab.finalBudget || collab.proposedBudget)}
                                    </div>
                                  </div>

                                  <div className="space-y-0.5">
                                    <span className="text-[11px] text-slate-500 font-medium">Jadwal Pelaksanaan</span>
                                    <div className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                      <span className="truncate">
                                        {collab.startDate && collab.endDate
                                          ? `${formatDate(collab.startDate)} s/d ${formatDate(collab.endDate)}`
                                          : "Sesuai Jadwal"}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="space-y-0.5 max-w-[180px]">
                                    <span className="text-[11px] text-slate-500 font-medium">Penerima Manfaat</span>
                                    <div className="text-xs font-semibold text-slate-800 truncate" title={collab.targetBeneficiaries || "-"}>
                                      {collab.targetBeneficiaries || "-"}
                                    </div>
                                  </div>

                                  <div className="space-y-0.5">
                                    <span className="text-[11px] text-slate-500 font-medium block">Dokumen MoU</span>
                                    {collab.mouDocumentUrl ? (
                                      <a
                                        href={collab.mouDocumentUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10519B] hover:underline"
                                      >
                                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                                        <span className="truncate">Lihat Berkas MoU</span>
                                        <ExternalLink className="w-3 h-3 ml-0.5 shrink-0" />
                                      </a>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                                        <Clock className="w-3.5 h-3.5 shrink-0" />
                                        <span>Menunggu Berkas</span>
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Tombol Aksi di Bawah Bar Informasi */}
                                <div className="flex items-center justify-end gap-2.5 pt-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="text-xs font-semibold border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl px-3.5 py-2 cursor-pointer shadow-2xs"
                                    onClick={() => {
                                      setActiveCollaborationChatId(collab.id);
                                      setActiveMenu("conversations");
                                    }}
                                    leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                                  >
                                    Pesan
                                  </Button>

                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="text-xs font-semibold border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl px-4 py-2 cursor-pointer shadow-2xs"
                                    onClick={() => {
                                      setSelectedCollabForDetail(collab);
                                      navigateToSubRoute(`/dashboard/collaborations/${collab.id}`);
                                    }}
                                    leftIcon={collab.status === "NEGOTIATION" ? <FileCheck2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                  >
                                    {collab.status === "NEGOTIATION"
                                      ? "Tinjau Kesepakatan"
                                      : collab.status === "AGREED"
                                      ? "Detail Kontrak"
                                      : "Lihat Catatan"}
                                  </Button>

                                  {linkedProgram && (
                                    <Button
                                      type="button"
                                      variant="primary"
                                      size="sm"
                                      className="text-xs font-bold bg-[#10519B] hover:bg-[#0C3D75] text-white rounded-xl px-4 py-2 cursor-pointer shadow-xs"
                                      onClick={() => {
                                        setSelectedProgramForDetail(linkedProgram);
                                        navigateToSubRoute(`/dashboard/programs/${linkedProgram.id}`);
                                      }}
                                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                                    >
                                      Buka Pelaksanaan Program
                                    </Button>
                                  )}
                                </div>

                                {/* Catatan Kesepakatan jika ada */}
                                {(() => {
                                  if (!collab.notes) return null;
                                  const plan = parseCollaborationPlan(collab.notes);
                                  const noteText = plan.textNotes?.trim();
                                  const milestonesCount = plan.milestones?.length || 0;

                                  if (!noteText && milestonesCount === 0) return null;

                                  return (
                                    <div className="text-xs text-slate-600 bg-slate-50/80 p-3 rounded-xl border border-slate-200/60 flex items-start gap-2">
                                      <span className="font-semibold text-slate-800 shrink-0">Catatan:</span>
                                      <span className="text-slate-700 leading-relaxed">
                                        {noteText || `Telah disusun ${milestonesCount} tahapan milestone pelaksanaan yang siap difinalisasi bersama mitra.`}
                                      </span>
                                    </div>
                                  );
                                })()}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW: PROGRAMS (PELAKSANAAN PROGRAM & IMPACT TRACKING) */}
                {/* ========================================================================= */}
                {activeMenu === "programs" && (
                  selectedProgramForDetail ? (
                    <PartnerProgramDetailPageView
                      program={selectedProgramForDetail}
                      onBack={() => {
                        setSelectedProgramForDetail(null);
                        navigateToSubRoute("/dashboard/programs");
                      }}
                      onProgramUpdated={() => {
                        fetchPrograms();
                      }}
                      onOpenChat={(collabId) => {
                        setSelectedProgramForDetail(null);
                        if (collabId) {
                          setActiveCollaborationChatId(collabId);
                        }
                        setActiveMenu("conversations");
                      }}
                    />
                  ) : (
                    <div className="space-y-5">
                      {/* Page Header: Pelaksanaan Program & Monitoring */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 w-full">
                        <div className="space-y-1">
                          <h1
                            className="text-2xl sm:text-3xl font-extrabold text-[#181343] tracking-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            Pelaksanaan Program &amp; Monitoring
                          </h1>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Pantau realisasi milestone lapangan, serapan dana, serta pelaporan akuntabilitas kegiatan.
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={handleRefreshAll}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-xs"
                            title="Segarkan program"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPrograms ? "animate-spin text-[#009E75]" : "text-slate-500"}`} />
                            <span>Segarkan</span>
                          </button>
                        </div>
                      </div>

                      {/* 1. 4 KPI Card Pelaksanaan Program (Desain Clean, Modern & Konsisten Persis Kolaborasi Aktif) */}
                      {(() => {
                        const opStats = {
                          inProgress: programs.filter((p) => p.status === "IN_PROGRESS").length,
                          pendingActivities: programs.reduce(
                            (acc, p) => acc + (p.pendingActivitiesCount ?? (p.status === "IN_PROGRESS" ? 1 : 0)),
                            0
                          ),
                          pendingVerification: programs.reduce(
                            (acc, p) => acc + (p.pendingVerificationCount || 0),
                            0
                          ),
                          completed: programs.filter((p) => p.status === "COMPLETED").length,
                        };

                        return (
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                            {/* Kartu 1: Program Berjalan */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-50/95 block">
                                  Program Berjalan
                                </span>
                                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                  <FilledKpiIcon icon={Activity} className="w-4 h-4 text-cyan-300" />
                                </div>
                              </div>
                              <div className="text-2xl sm:text-[28px] font-black text-white tracking-tight tabular-nums leading-none drop-shadow-2xs">
                                {opStats.inProgress}
                              </div>
                              <span className="text-[11px] text-blue-100/90 font-medium block truncate">
                                Program dalam pelaksanaan
                              </span>
                            </div>

                            {/* Kartu 2: Aktivitas Tersisa */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-50/95 block">
                                  Aktivitas Tersisa
                                </span>
                                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                  <FilledKpiIcon icon={CheckCircle2} className="w-4 h-4 text-amber-300" />
                                </div>
                              </div>
                              <div className="text-2xl sm:text-[28px] font-black text-white tracking-tight tabular-nums leading-none drop-shadow-2xs">
                                {opStats.pendingActivities}
                              </div>
                              <span className="text-[11px] text-blue-100/90 font-medium block truncate">
                                Kegiatan yang belum selesai
                              </span>
                            </div>

                            {/* Kartu 3: Menunggu Verifikasi */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-50/95 block">
                                  Menunggu Verifikasi
                                </span>
                                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                  <FilledKpiIcon icon={Clock} className="w-4 h-4 text-amber-300" />
                                </div>
                              </div>
                              <div className="text-2xl sm:text-[28px] font-black text-white tracking-tight tabular-nums leading-none drop-shadow-2xs">
                                {opStats.pendingVerification}
                              </div>
                              <span className="text-[11px] text-blue-100/90 font-medium block truncate">
                                Laporan perlu ditinjau
                              </span>
                            </div>

                            {/* Kartu 4: Program Selesai */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-50/95 block">
                                  Program Selesai
                                </span>
                                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                  <FilledKpiIcon icon={FileCheck2} className="w-4 h-4 text-emerald-300" />
                                </div>
                              </div>
                              <div className="text-2xl sm:text-[28px] font-black text-white tracking-tight tabular-nums leading-none drop-shadow-2xs">
                                {opStats.completed}
                              </div>
                              <span className="text-[11px] text-blue-100/90 font-medium block truncate">
                                Program yang telah rampung
                              </span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* 2. Filter & Pencarian yang Rapi dalam Bahasa Indonesia */}
                      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                        <div className="flex flex-col sm:flex-row items-center gap-3">
                          <div className="relative flex-1 w-full">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              placeholder="Cari judul program, perusahaan mitra, inisiatif, atau lokasi..."
                              value={programSearch}
                              onChange={(e) => {
                                setProgramSearch(e.target.value);
                                setProgramPage(1);
                              }}
                              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                            />
                          </div>

                          <div className="w-full sm:w-auto">
                            <select
                              value={programFocusFilter}
                              onChange={(e) => {
                                setProgramFocusFilter(e.target.value);
                                setProgramPage(1);
                              }}
                              className="w-full sm:w-auto text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                            >
                              <option value="ALL">Semua Bidang CSR</option>
                              {csrFocusAreaEnum.map((fa: CsrFocusArea) => (
                                <option key={fa} value={fa}>
                                  {FOCUS_AREA_CONFIG[fa]?.label || fa}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Status Filter Chips - Bahasa Indonesia, tanpa kode teknis internal */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
                            <Filter className="w-3.5 h-3.5" /> Status Program:
                          </span>
                          {[
                            { id: "ALL", label: "Semua Status" },
                            { id: "PLANNED", label: "Persiapan" },
                            { id: "IN_PROGRESS", label: "Sedang Berjalan" },
                            { id: "COMPLETED", label: "Selesai" },
                            { id: "ON_HOLD", label: "Ditunda" },
                            { id: "CANCELLED", label: "Dibatalkan" },
                          ].map((chip) => {
                            const isSelected = programStatusFilter === chip.id;
                            return (
                              <button
                                key={chip.id}
                                type="button"
                                onClick={() => {
                                  setProgramStatusFilter(chip.id);
                                  setProgramPage(1);
                                }}
                                className={`text-xs px-3.5 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${isSelected
                                  ? "bg-[#0E60A1] hover:bg-[#0D5B99] text-white shadow-xs font-semibold"
                                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80"
                                  }`}
                              >
                                {chip.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. Sederhanakan Kartu Program: Fokus pada Monitoring Aktivitas & Bukti Lapangan */}
                      {isLoadingPrograms ? (
                        <CardGridSkeleton count={3} />
                      ) : filteredPrograms.length === 0 ? (
                        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-2xs space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                            <Activity className="w-6 h-6" />
                          </div>
                          <h4 className="text-base font-bold text-slate-900">
                            Tidak Ada Program Ditemukan
                          </h4>
                          <p className="text-xs text-slate-500 max-w-md mx-auto">
                            {programSearch || programStatusFilter !== "ALL" || programFocusFilter !== "ALL"
                              ? "Tidak ada program yang sesuai dengan kata kunci pencarian Anda."
                              : "Program lapangan dibuat secara otomatis setelah perjanjian MoU disahkan (status AGREED) bersama perusahaan donor."}
                          </p>
                          {collaborations.some((c) => c.status === "NEGOTIATION") && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setActiveMenu("collaborations")}
                              leftIcon={<FileCheck2 className="w-4 h-4" />}
                              className="mt-2"
                            >
                              Buka Tab Kolaborasi & Selesaikan MoU
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-3.5">
                            {paginatedPrograms.map((prog) => {
                              const categoryConfig = getProgramCategoryVisual(prog.focusArea);
                              const CategoryIcon = categoryConfig.icon;
                              const activityProgress =
                                prog.status === "COMPLETED"
                                  ? 100
                                  : Math.min(100, Math.max(0, prog.activityProgressPercent ?? 0));
                              const pendingVerif = prog.pendingVerificationCount ?? 0;
                              const budgetNum = parseFloat(prog.budget || "0");
                              const spentNum = parseFloat(prog.spentBudget || "0");
                              const spentPercent = budgetNum > 0 ? Math.min(100, Math.round((spentNum / budgetNum) * 100)) : 0;

                              return (
                                <div
                                  key={prog.id}
                                  onClick={() => {
                                    setSelectedProgramForDetail(prog);
                                    navigateToSubRoute(`/dashboard/programs/${prog.id}`);
                                  }}
                                  className="group relative bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer"
                                >
                                  {/* Sisi Kiri: Thumbnail Kategori & Info Utama */}
                                  <div className="flex items-center gap-4 min-w-0 flex-1 lg:pr-8 xl:pr-10">
                                    {/* Thumbnail Box */}
                                    <div
                                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0 transition-colors ${categoryConfig.thumbnailBg}`}
                                    >
                                      <CategoryIcon className={`w-6 h-6 sm:w-7 sm:h-7 ${categoryConfig.iconColor}`} />
                                    </div>

                                    {/* Text Block */}
                                    <div className="space-y-1.5 min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span
                                          className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md ${categoryConfig.badgeClass}`}
                                        >
                                          {categoryConfig.label}
                                        </span>
                                        {prog.sustainabilityReport && (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                            <Sparkles className="w-3 h-3 text-emerald-600" />
                                            <span>Laporan ESG Siap</span>
                                          </span>
                                        )}
                                      </div>

                                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug group-hover:text-[#181343] transition-colors line-clamp-2 max-w-full lg:max-w-[360px] xl:max-w-[430px]">
                                        {cleanProposalText(prog.title)}
                                      </h3>

                                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-normal">
                                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span className="truncate">{prog.companyName || "Perusahaan Mitra"}</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Kolom Tengah 1: Progress Program */}
                                  <div className="flex lg:flex-col items-center lg:items-start justify-between lg:justify-center min-w-[120px] lg:min-w-[135px] px-2 sm:px-4 lg:pl-6 lg:pr-4 lg:border-l lg:border-slate-100 py-0.5 space-y-0 lg:space-y-1.5">
                                    <span className="text-[11px] font-medium text-slate-500">
                                      Progress Program
                                    </span>
                                    <div className="space-y-1.5">
                                      <div className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                                        {activityProgress}%
                                      </div>
                                      <div className="w-24 sm:w-28 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full transition-all duration-500 ${activityProgress >= 100
                                            ? "bg-emerald-600"
                                            : activityProgress > 0
                                              ? "bg-[#181343]"
                                              : "bg-slate-200"
                                            }`}
                                          style={{ width: `${Math.min(activityProgress, 100)}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Kolom Tengah 2: Lokasi */}
                                  <div className="flex items-center gap-2 min-w-[125px] lg:min-w-[145px] px-2 sm:px-4 lg:pl-6 lg:pr-4 lg:border-l lg:border-slate-100 py-0.5">
                                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                    <div className="min-w-0 text-xs">
                                      <span className="font-semibold text-slate-900 block truncate">
                                        {prog.targetCity || "Indonesia"}
                                      </span>
                                      <span className="text-[11px] text-slate-500 block truncate">
                                        {prog.targetProvince || "Nasional"}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Kolom Kanan: Status & Anggaran */}
                                  <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center min-w-[160px] lg:min-w-[185px] px-2 sm:px-4 lg:pl-6 lg:pr-4 lg:border-l lg:border-slate-100 py-0.5 space-y-2">
                                    {/* Status Badge Pill */}
                                    <div>{renderProgramStatusPill(prog.status, pendingVerif)}</div>

                                    {/* Anggaran & Serapan */}
                                    <div className="text-left sm:text-right space-y-0.5">
                                      <div className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums">
                                        <span>{formatRupiah(prog.budget)}</span>
                                      </div>
                                      <span className="text-[11px] text-slate-500 font-normal block">
                                        Serapan: {formatRupiah(prog.spentBudget || "0")}
                                        {budgetNum > 0 ? ` (${spentPercent}%)` : ""}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Ujung Kanan: Tombol Navigasi Panah */}
                                  <div className="hidden lg:flex items-center justify-center pl-1">
                                    <div className="w-9 h-9 rounded-xl border border-slate-200/90 bg-slate-50 text-slate-400 group-hover:bg-[#181343] group-hover:text-white group-hover:border-[#181343] group-hover:translate-x-0.5 transition-all flex items-center justify-center shrink-0">
                                      <ChevronRight className="w-4 h-4" />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Pagination Bar */}
                          {filteredPrograms.length > 0 && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                              <div>
                                Menampilkan{" "}
                                <span className="font-bold text-[#181343]">
                                  {Math.min((programPage - 1) * PROGRAM_ITEMS_PER_PAGE + 1, filteredPrograms.length)}
                                </span>
                                {" - "}
                                <span className="font-bold text-[#181343]">
                                  {Math.min(programPage * PROGRAM_ITEMS_PER_PAGE, filteredPrograms.length)}
                                </span>{" "}
                                dari{" "}
                                <span className="font-bold text-[#181343]">
                                  {filteredPrograms.length}
                                </span>{" "}
                                program
                              </div>

                              {totalProgramPages > 1 && (
                                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                  <button
                                    type="button"
                                    disabled={programPage <= 1}
                                    onClick={() => setProgramPage((p) => Math.max(1, p - 1))}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="px-2 text-slate-500 font-medium">
                                    Halaman {programPage} dari {totalProgramPages}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={programPage >= totalProgramPages}
                                    onClick={() => setProgramPage((p) => Math.min(totalProgramPages, p + 1))}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW: ANALYTICS (LAPORAN & DAMPAK ESG) */}
                {/* ========================================================================= */}
                {activeMenu === "analytics" && (
                  <EsgAnalyticsView
                    role="PARTNER"
                    organizationName={partner?.name}
                    programs={programs}
                    onOpenProgramDetail={(p) => {
                      const found = programs.find((item) => item.id === p.id);
                      if (found) {
                        setSelectedProgramForDetail(found);
                        setActiveMenu("programs");
                      }
                    }}
                  />
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW 6: PROFILE (PROFIL LEMBAGA) */}
                {/* ========================================================================= */}
                {activeMenu === "profile" && partner && (
                  <PartnerFullProfileView
                    partner={partner}
                    programs={programs}
                    collaborations={collaborations}
                    isOwner={true}
                    onProfileUpdated={(updated) => {
                      setPartner(updated);
                    }}
                  />
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW: CONVERSATIONS (PESAN & NEGOSIASI) */}
                {/* ========================================================================= */}
                {activeMenu === "conversations" && (
                  <div className="w-full h-full min-h-0 flex-1 flex flex-col">
                    <ConversationCenterView
                      userRole="PARTNER_ADMIN"
                      initialCollaborationId={activeCollaborationChatId}
                      onViewCollaborationDetails={async (collabId) => {
                        let found = collaborations.find((c) => c.id === collabId);
                        if (!found) {
                          try {
                            const token = localStorage.getItem("accessToken");
                            if (token) {
                              const res = await fetch(`/api/collaborations/${collabId}`, {
                                headers: { Authorization: `Bearer ${token}` },
                              });
                              if (res.ok) {
                                const json = await res.json();
                                found = json.data?.data || json.data;
                              }
                            }
                          } catch (err) {
                            console.error("Gagal memuat detail kolaborasi:", err);
                          }
                        }
                        if (found) {
                          setSelectedCollabForDetail(found);
                        }
                        setActiveMenu("collaborations");
                      }}
                    />
                  </div>
                )}

                {/* ========================================================================= */}
                {/* SUBVIEW: AI CHATBOT (FULL-SCREEN AI ADVISOR) */}
                {/* ========================================================================= */}
                {activeMenu === "chat" && (
                  <div className="w-full h-full min-h-0 flex-1 flex flex-col">
                    <ChatbotView
                      role={user.role}
                      userName={user.name}
                      organizationName={partner?.name}
                      onNavigate={(menu) => setActiveMenu(menu as PartnerNavMenu)}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* --- MODALS --- */}
      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isUserProfileModalOpen}
        onClose={() => setIsUserProfileModalOpen(false)}
        user={currentUser}
        onProfileUpdated={(updated) => {
          setCurrentUser(updated);
          onProfileUpdated?.(updated);
        }}
      />

      {/* Modal Detail Undangan Kolaborasi */}
      <InvitationDetailModal
        isOpen={isInvitationDetailModalOpen}
        onClose={() => setIsInvitationDetailModalOpen(false)}
        invitation={selectedInvitationForDetail}
        opportunityMatch={opportunities.find((o) => o.id === selectedInvitationForDetail?.opportunityId)}
        onAccept={(inv) => {
          setSelectedInvitationForRespond(inv);
          setInvitationResponseType("ACCEPTED");
          setIsRespondModalOpen(true);
        }}
        onDecline={(inv) => {
          setSelectedInvitationForRespond(inv);
          setInvitationResponseType("DECLINED");
          setIsRespondModalOpen(true);
        }}
        onApplyProposal={(inv) => {
          const oppMatch = opportunities.find((o) => o.id === inv.opportunityId);
          if (oppMatch) {
            setSelectedOppForDetail(null);
            setSelectedOppForProposal(oppMatch);
            setActiveMenu("explore");
          } else {
            setSelectedOppForDetail(null);
            setSelectedOppForProposal({
              id: inv.opportunityId,
              companyId: inv.companyId,
              companyName: inv.companyName || "Perusahaan Mitra",
              title: inv.opportunityTitle || "Peluang CSR",
              description: inv.opportunityDescription || "",
              focusArea: (inv.opportunityFocusArea as any) || "PENDIDIKAN",
              targetCity: inv.opportunityTargetLocation || null,
              estimatedBudget: inv.opportunityBudget || "0",
              deadline: inv.opportunityDeadline || new Date().toISOString(),
              status: "OPEN",
              createdAt: inv.createdAt,
            });
            setActiveMenu("explore");
          }
        }}
        onViewOpportunity={handleOpenOpportunityDetailFromInvitation}
        onViewCompany={(companyId) => {
          handleViewCompanyDetail(companyId);
        }}
      />

      {/* Modal Respons Undangan Resmi Kolaborasi (Terima / Tolak dengan Template) */}
      <RespondInvitationModal
        isOpen={isRespondModalOpen}
        onClose={() => setIsRespondModalOpen(false)}
        invitation={selectedInvitationForRespond}
        responseType={invitationResponseType}
        organizationName={partner?.name || "Yayasan / Lembaga Mitra"}
        onSuccess={() => {
          fetchInvitations();
        }}
        onProceedToProposal={(inv) => {
          const oppMatch = opportunities.find((o) => o.id === inv.opportunityId);
          if (oppMatch) {
            setSelectedOppForDetail(null);
            setSelectedOppForProposal(oppMatch);
            setActiveMenu("explore");
          } else {
            setSelectedOppForDetail(null);
            setSelectedOppForProposal({
              id: inv.opportunityId,
              companyId: inv.companyId,
              companyName: inv.companyName || "Perusahaan Mitra",
              title: inv.opportunityTitle || "Peluang CSR",
              description: inv.opportunityDescription || "",
              focusArea: (inv.opportunityFocusArea as any) || "PENDIDIKAN",
              targetCity: inv.opportunityTargetLocation || null,
              estimatedBudget: inv.opportunityBudget || "0",
              deadline: inv.opportunityDeadline || new Date().toISOString(),
              status: "OPEN",
              createdAt: inv.createdAt,
            });
            setActiveMenu("explore");
          }
        }}
      />

      {/* Modal Perbaiki / Revisi Proposal */}
      <EditProposalModal
        isOpen={isEditProposalModalOpen}
        onClose={() => {
          setIsEditProposalModalOpen(false);
          setProposalForEdit(null);
        }}
        proposal={proposalForEdit}
        onSuccess={() => {
          fetchProposals();
        }}
      />
    </div>
  );
}
