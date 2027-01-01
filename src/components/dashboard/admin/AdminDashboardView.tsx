"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { DashboardHeader, NotificationItem } from "../DashboardHeader";
import { DashboardHeaderBackdrop } from "../common/DashboardPageHeader";
import { DashboardTabSkeleton } from "../common/DashboardTabSkeleton";
import type { UserProfileData } from "../UserProfileModal";
import { AdminSidebar } from "./AdminSidebar";
import { AdminNavMenu, AdminOverviewResponse } from "./types";
import {
  useSyncedDashboardMenu,
  resolveSubRouteFromPathname,
} from "../routing/dashboard-routes";

const TabLoading = () => <DashboardTabSkeleton />;

const UserProfileModal = dynamic(
  () => import("../UserProfileModal").then((m) => m.UserProfileModal),
  { ssr: false }
);
const AdminOverviewView = dynamic(
  () => import("./views/AdminOverviewView").then((m) => m.AdminOverviewView),
  { loading: TabLoading }
);
const AdminCompaniesView = dynamic(
  () => import("./views/AdminCompaniesView").then((m) => m.AdminCompaniesView),
  { loading: TabLoading }
);
const AdminPartnersView = dynamic(
  () => import("./views/AdminPartnersView").then((m) => m.AdminPartnersView),
  { loading: TabLoading }
);
const AdminUsersView = dynamic(
  () => import("./views/AdminUsersView").then((m) => m.AdminUsersView),
  { loading: TabLoading }
);
const AdminModerationView = dynamic(
  () => import("./views/AdminModerationView").then((m) => m.AdminModerationView),
  { loading: TabLoading }
);
const AdminDisputesView = dynamic(
  () => import("./views/AdminDisputesView").then((m) => m.AdminDisputesView),
  { loading: TabLoading }
);
const AdminProgramsView = dynamic(
  () => import("./views/AdminProgramsView").then((m) => m.AdminProgramsView),
  { loading: TabLoading }
);
const AdminProgramAuditPageView = dynamic(
  () => import("./views/AdminProgramAuditPageView").then((m) => m.AdminProgramAuditPageView),
  { loading: TabLoading }
);
const AdminImpactView = dynamic(
  () => import("./views/AdminImpactView").then((m) => m.AdminImpactView),
  { loading: TabLoading }
);
const AdminSystemAuditView = dynamic(
  () => import("./views/AdminSystemAuditView").then((m) => m.AdminSystemAuditView),
  { loading: TabLoading }
);

interface AdminDashboardViewProps {
  user: UserProfileData;
  onLogout?: () => void;
  onProfileUpdated?: (updatedUser: UserProfileData) => void;
}

export function AdminDashboardView({
  user,
  onLogout,
  onProfileUpdated,
}: AdminDashboardViewProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfileData>(user);
  const [activeMenu, setActiveMenu] = useSyncedDashboardMenu<AdminNavMenu>(user.role, "overview");
  const [selectedProgramIdForAudit, setSelectedProgramIdForAudit] = useState<string | null>(null);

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
    const sub = resolveSubRouteFromPathname(pathname, user.role);
    if (sub.menu === "programs" && sub.action === "detail" && sub.entityId) {
      setSelectedProgramIdForAudit(sub.entityId);
    } else {
      setSelectedProgramIdForAudit(null);
    }
  }, [pathname, user.role]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isUserProfileModalOpen, setIsUserProfileModalOpen] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; max-age=0";
      window.location.href = "/login";
    }
  };

  const fetchOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    setOverviewError(null);
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login berakhir.");

      const res = await fetch("/api/admin/overview", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal memuat ringkasan platform");
      }
      setOverview(json.data);
    } catch (err: any) {
      setOverviewError(err.message || "Gagal memuat ringkasan platform");
    } finally {
      setIsLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // Build real platform notifications from database escalationQueue
  const headerNotifications = useMemo<NotificationItem[]>(() => {
    if (!overview) return [];
    const items: NotificationItem[] = [];

    overview.escalationQueue.unverifiedCompanies.forEach((c) => {
      items.push({
        id: `adm-comp-${c.id}`,
        title: `Perusahaan Menunggu Verifikasi: ${c.name}`,
        description: `${c.city || "Lokasi belum diisi"} | ${c.industry || "Industri umum"}`,
        time: "Perlu tinjauan legalitas",
        type: "collab",
        actionMenu: "companies",
        isRead: false,
      });
    });

    overview.escalationQueue.unverifiedPartners.forEach((p) => {
      items.push({
        id: `adm-part-${p.id}`,
        title: `Mitra NGO Menunggu Verifikasi: ${p.name}`,
        description: `${p.city || "Lokasi belum diisi"} | ${p.focusArea}`,
        time: "Perlu tinjauan legalitas",
        type: "proposal",
        actionMenu: "partners",
        isRead: false,
      });
    });

    overview.escalationQueue.flaggedPrograms.forEach((fp) => {
      items.push({
        id: `adm-prog-${fp.id}`,
        title: `Program Berstatus ${fp.status === "CANCELLED" ? "Dibatalkan" : "Ditunda"}`,
        description: `${fp.title} (${fp.companyName || "Perusahaan"})`,
        time: "Eskalasi program",
        type: "program",
        actionMenu: "programs",
        isRead: false,
      });
    });

    return items.slice(0, 8);
  }, [overview]);

  const handleSelectMenu = useCallback(
    (menu: AdminNavMenu) => {
      setSelectedProgramIdForAudit(null);
      setActiveMenu(menu);
    },
    [setActiveMenu]
  );

  const handleOpenProgramAudit = useCallback(
    (programId: string) => {
      setSelectedProgramIdForAudit(programId);
      navigateToSubRoute(`/dashboard/admin/programs/${programId}`);
    },
    [navigateToSubRoute]
  );

  const headerMeta = useMemo(() => {
    switch (activeMenu) {
      case "companies":
        return { title: "Perusahaan Sponsor", crumb: "Perusahaan Sponsor" };
      case "partners":
        return { title: "Mitra Pelaksana (NGO)", crumb: "Mitra Pelaksana (NGO)" };
      case "users":
        return { title: "Pengguna Sistem", crumb: "Pengguna Sistem" };
      case "moderation":
        return { title: "Moderasi Peluang & Proposal", crumb: "Moderasi Peluang & Proposal" };
      case "disputes":
        return { title: "Laporan & Sengketa", crumb: "Laporan & Sengketa" };
      case "programs":
        return {
          title: selectedProgramIdForAudit
            ? "Detail Audit Program"
            : "Pengawasan Program & Dana",
          crumb: "Pengawasan Program & Dana",
        };
      case "impact":
        return { title: "Suara Warga & Dampak ESG", crumb: "Suara Warga & Dampak ESG" };
      case "system":
        return { title: "Sistem, AI & Log Audit", crumb: "Sistem, AI & Log Audit" };
      default:
        return { title: "Ringkasan Platform", crumb: "Ringkasan Platform" };
    }
  }, [activeMenu, selectedProgramIdForAudit]);

  const breadcrumbs = useMemo(() => {
    if (activeMenu === "programs" && selectedProgramIdForAudit) {
      return [
        { label: "Super Admin", onClick: () => handleSelectMenu("overview") },
        {
          label: "Pengawasan Program & Dana",
          onClick: () => {
            setSelectedProgramIdForAudit(null);
            navigateToSubRoute("/dashboard/admin/programs");
          },
        },
        { label: "Detail Audit Program" },
      ];
    }

    return [
      { label: "Super Admin", onClick: () => handleSelectMenu("overview") },
      { label: headerMeta.crumb },
    ];
  }, [activeMenu, selectedProgramIdForAudit, headerMeta.crumb, handleSelectMenu]);

  const sidebarCounts = useMemo(
    () => ({
      unverifiedCompanies: overview?.escalationQueue.unverifiedCompanies.length ?? 0,
      unverifiedPartners: overview?.escalationQueue.unverifiedPartners.length ?? 0,
      flaggedPrograms:
        (overview?.escalationQueue.flaggedPrograms.length ?? 0) +
        (overview?.escalationQueue.lowRatedPrograms.length ?? 0),
    }),
    [overview]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFD] text-[#0A2558] flex flex-col lg:flex-row font-sans">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#10519B] focus:text-white focus:text-xs focus:font-bold"
      >
        Lewati ke konten utama
      </a>

      <AdminSidebar
        user={currentUser}
        activeMenu={activeMenu}
        onSelectMenu={handleSelectMenu}
        counts={sidebarCounts}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onLogout={handleLogout}
        onOpenProfile={() => setIsUserProfileModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <DashboardHeader
          user={currentUser}
          onOpenProfile={() => setIsUserProfileModalOpen(true)}
          breadcrumbs={breadcrumbs}
          title={headerMeta.title}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onNavigateMenu={(menu) => handleSelectMenu(menu as AdminNavMenu)}
          notifications={headerNotifications}
          onLogout={handleLogout}
        />

        <div className="relative flex-1 flex flex-col min-w-0 min-h-0 overflow-x-clip">
          {activeMenu === "overview" ? (
            <DashboardHeaderBackdrop />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-0 h-72 sm:h-80 bg-gradient-to-b from-[#EBF3FC]/75 via-[#F4F8FD]/35 to-transparent z-0"
            />
          )}

          <main
            id="main-content"
            tabIndex={-1}
            className="relative z-10 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 focus:outline-none"
          >
          {activeMenu === "overview" && (
            <AdminOverviewView
              overview={overview}
              isLoading={isLoadingOverview}
              error={overviewError}
              adminName={currentUser.name}
              onRefresh={fetchOverview}
              onNavigateMenu={handleSelectMenu}
              onOpenProgramAudit={handleOpenProgramAudit}
            />
          )}

          {activeMenu === "companies" && <AdminCompaniesView onMutated={fetchOverview} />}

          {activeMenu === "partners" && <AdminPartnersView onMutated={fetchOverview} />}

          {activeMenu === "users" && (
            <AdminUsersView
              currentAdminId={currentUser.id}
              onMutated={fetchOverview}
            />
          )}

          {activeMenu === "moderation" && <AdminModerationView onMutated={fetchOverview} />}

          {activeMenu === "disputes" && (
            <AdminDisputesView
              onMutated={fetchOverview}
              onOpenProgramAudit={handleOpenProgramAudit}
            />
          )}

          {activeMenu === "programs" &&
            (selectedProgramIdForAudit ? (
              <AdminProgramAuditPageView
                programId={selectedProgramIdForAudit}
                onBack={() => {
                  setSelectedProgramIdForAudit(null);
                  navigateToSubRoute("/dashboard/admin/programs");
                }}
              />
            ) : (
              <AdminProgramsView onOpenProgramAudit={handleOpenProgramAudit} />
            ))}

          {activeMenu === "impact" && (
            <AdminImpactView onOpenProgramAudit={handleOpenProgramAudit} />
          )}

          {activeMenu === "system" && <AdminSystemAuditView />}
          </main>
        </div>
      </div>

      <UserProfileModal
        isOpen={isUserProfileModalOpen}
        onClose={() => setIsUserProfileModalOpen(false)}
        user={currentUser}
        onProfileUpdated={(updated) => {
          setCurrentUser(updated);
          onProfileUpdated?.(updated);
        }}
      />
    </div>
  );
}
