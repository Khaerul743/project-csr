"use client";

import React from "react";
import {
  LayoutDashboard,
  FileText,
  HeartHandshake,
  Users,
  Inbox,
  FileCheck2,
  Building2,
  LogOut,
  X,
  Activity,
  BarChart3,
  MessageSquare,
  Sparkles,
  Wallet,
  Award,
  MessageSquareHeart,
  LayoutTemplate,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AppLogo } from "@/components/ui/app-logo";

export type CompanyNavMenu =
  | "overview"
  | "chat"
  | "opportunities"
  | "partners"
  | "proposals"
  | "collaborations"
  | "conversations"
  | "programs"
  | "finances"
  | "partner-performance"
  | "sentiment"
  | "analytics"
  | "team"
  | "templates"
  | "profile";

interface NavItem {
  id: CompanyNavMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  user: {
    id?: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string | null;
    phone?: string | null;
    position?: string | null;
  };
  organizationName?: string;
  activeMenu: CompanyNavMenu;
  onSelectMenu: (menu: CompanyNavMenu) => void;
  counts?: {
    proposals?: number;
    programs?: number;
  };
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  onOpenProfile?: () => void;
}

import { isAiFeatureEnabled } from "@/common/config/ai-feature-flag";

export function Sidebar({
  user,
  organizationName,
  activeMenu,
  onSelectMenu,
  counts,
  isOpenMobile,
  onCloseMobile,
  onLogout,
  onOpenProfile,
}: SidebarProps) {
  const isManagement = user.role === "MANAGEMENT";
  const aiEnabled = isAiFeatureEnabled();

  const navigationSections: NavSection[] = isManagement
    ? [
      {
        title: "PENGAWASAN EKSEKUTIF",
        items: [
          {
            id: "overview" as CompanyNavMenu,
            label: "Ringkasan",
            icon: LayoutDashboard,
          },
          {
            id: "programs" as CompanyNavMenu,
            label: "Pengawasan Program",
            icon: Activity,
            count: counts?.programs,
          },
          {
            id: "finances" as CompanyNavMenu,
            label: "Pengawasan Anggaran",
            icon: Wallet,
          },
          {
            id: "partner-performance" as CompanyNavMenu,
            label: "Evaluasi Kinerja Mitra",
            icon: Award,
          },
          {
            id: "sentiment" as CompanyNavMenu,
            label: "Suara Warga & Sentimen",
            icon: MessageSquareHeart,
          },
          {
            id: "analytics" as CompanyNavMenu,
            label: "Laporan & Dampak ESG",
            icon: BarChart3,
          },
        ],
      },
      {
        title: "INISIATIF & MITRA",
        items: [
          {
            id: "opportunities" as CompanyNavMenu,
            label: "Katalog Peluang CSR",
            icon: FileText,
          },
          {
            id: "partners" as CompanyNavMenu,
            label: "Eksplorasi Mitra",
            icon: HeartHandshake,
          },
        ],
      },
      ...(aiEnabled
        ? [
          {
            title: "KONSULTASI STRATEGIS",
            items: [
              {
                id: "chat" as CompanyNavMenu,
                label: "AI CSR Advisor",
                icon: Sparkles,
              },
            ],
          },
        ]
        : []),
      {
        title: "TATA KELOLA KORPORAT",
        items: [
          {
            id: "team" as CompanyNavMenu,
            label: "Anggota Tim",
            icon: Users,
          },
          {
            id: "profile" as CompanyNavMenu,
            label: "Profil Perusahaan",
            icon: Building2,
          },
        ],
      },
    ]
    : [
      {
        title: "UTAMA",
        items: [
          {
            id: "overview" as CompanyNavMenu,
            label: "Ringkasan",
            icon: LayoutDashboard,
          },
          ...(aiEnabled
            ? [
              {
                id: "chat" as CompanyNavMenu,
                label: "AI CSR Advisor",
                icon: Sparkles,
              },
            ]
            : []),
          {
            id: "opportunities" as CompanyNavMenu,
            label: "Peluang CSR",
            icon: FileText,
          },
        ],
      },
      {
        title: "KOLABORASI & MITRA",
        items: [
          {
            id: "partners" as CompanyNavMenu,
            label: "Kurasi Mitra",
            icon: HeartHandshake,
          },
          {
            id: "proposals" as CompanyNavMenu,
            label: "Kelola Proposal",
            icon: Inbox,
            count: counts?.proposals,
          },
          {
            id: "conversations" as CompanyNavMenu,
            label: "Pesan & Negosiasi",
            icon: MessageSquare,
          },
          {
            id: "collaborations" as CompanyNavMenu,
            label: "Kolaborasi & MoU",
            icon: FileCheck2,
          },
        ],
      },
      {
        title: "PELAKSANAAN & DAMPAK",
        items: [
          {
            id: "programs" as CompanyNavMenu,
            label: "Pelaksanaan Program",
            icon: Activity,
            count: counts?.programs,
          },
          {
            id: "finances" as CompanyNavMenu,
            label: "Pengawasan Anggaran",
            icon: Wallet,
          },
          {
            id: "partner-performance" as CompanyNavMenu,
            label: "Evaluasi Kinerja Mitra",
            icon: Award,
          },
          {
            id: "sentiment" as CompanyNavMenu,
            label: "Suara Warga & Sentimen",
            icon: MessageSquareHeart,
          },
          {
            id: "analytics" as CompanyNavMenu,
            label: "Laporan & Dampak ESG",
            icon: BarChart3,
          },
        ],
      },
      {
        title: "ORGANISASI",
        items: [
          {
            id: "team" as CompanyNavMenu,
            label: "Anggota Tim",
            icon: Users,
          },
          {
            id: "templates" as CompanyNavMenu,
            label: "Kustomisasi Template",
            icon: LayoutTemplate,
          },
          {
            id: "profile" as CompanyNavMenu,
            label: "Profil Perusahaan",
            icon: Building2,
          },
        ],
      },
    ];

  const handleItemClick = (id: CompanyNavMenu) => {
    onSelectMenu(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-[#0A2558] border-r border-[#DBEAFE]/80 select-none">
      {/* 1. Header & Brand - Tepat h-[74px], Logo Terpadu Landing Page & Nama Perusahaan dengan Truncate */}
      <div className="h-[74px] px-5 border-b border-[#DBEAFE]/80 flex items-center justify-between gap-2 shrink-0">
        <AppLogo
          size="md"
          theme="light"
          subtitle={organizationName || "Workspace Perusahaan"}
          className="min-w-0 flex-1"
        />

        {/* Close button on mobile */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0A2558] hover:bg-[#EDF6FF] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1765F5]"
          aria-label="Tutup Menu"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* 2. Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 pb-4 space-y-6">
        {navigationSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <span className="px-3 text-[10px] font-bold tracking-wider text-slate-600 uppercase">
              {section.title}
            </span>

            <div className="space-y-1 pt-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    className={`w-full h-8 sm:h-[34px] flex items-center justify-between px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#10519B] ${isActive
                      ? "bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] text-white shadow-2xs font-semibold"
                      : "text-[#0A2558] hover:bg-[#EDF6FF] hover:text-[#10519B]"
                      }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${isActive ? "text-white" : "text-slate-500 group-hover:text-[#10519B]"
                          }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {item.count !== undefined && item.count > 0 && (
                        <span
                          className={`min-w-[17px] h-[17px] px-1.5 flex items-center justify-center rounded-full text-[10px] font-bold leading-none shrink-0 transition-colors ${isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#EDF6FF] text-[#0A2558] border border-[#CBE7FD]"
                            }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Footer Logout di Sudut Kiri Bawah */}
      <div className="px-3.5 py-2.5 border-t border-[#DBEAFE]/80 bg-white shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="group w-full h-11 pl-1 pr-4 rounded-full bg-transparent hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all duration-150 cursor-pointer flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1765F5]"
          title="Keluar dari akun"
        >
          <div className="w-9 h-9 rounded-full bg-[#0A2558] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <span>{user.name ? user.name.trim().charAt(0).toUpperCase() : "U"}</span>
            )}
          </div>
          <div className="flex items-center gap-2.5 ml-4 shrink-0">
            <LogOut
              className="w-4 h-4 text-[#0A2558] group-hover:text-rose-600 transition-colors shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#0A2558] group-hover:text-rose-700 transition-colors whitespace-nowrap">
              Keluar dari akun
            </span>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Sticky fixed on left, width 64 = 256px seragam dengan Mitra & Admin) */}
      <aside className="hidden lg:block w-64 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Drawer content */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
