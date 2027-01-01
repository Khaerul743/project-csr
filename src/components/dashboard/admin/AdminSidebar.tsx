"use client";

import React, { useEffect } from "react";
import {
  Activity,
  Building2,
  Flag,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  ScrollText,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { AppLogo } from "@/components/ui/app-logo";
import { AdminNavMenu } from "./types";

interface AdminNavItem {
  id: AdminNavMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface AdminNavSection {
  title: string;
  items: AdminNavItem[];
}

interface AdminSidebarProps {
  user: {
    id?: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string | null;
    phone?: string | null;
    position?: string | null;
  };
  activeMenu: AdminNavMenu;
  onSelectMenu: (menu: AdminNavMenu) => void;
  counts?: {
    unverifiedCompanies?: number;
    unverifiedPartners?: number;
    flaggedPrograms?: number;
  };
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  onOpenProfile?: () => void;
}

export function AdminSidebar({
  user,
  activeMenu,
  onSelectMenu,
  counts,
  isOpenMobile,
  onCloseMobile,
  onLogout,
  onOpenProfile,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!isOpenMobile) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpenMobile, onCloseMobile]);

  const sections: AdminNavSection[] = [
    {
      title: "UTAMA",
      items: [
        {
          id: "overview",
          label: "Ringkasan Platform",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "EKOSISTEM & PENGGUNA",
      items: [
        {
          id: "companies",
          label: "Perusahaan Sponsor",
          icon: Building2,
        },
        {
          id: "partners",
          label: "Mitra Pelaksana (NGO)",
          icon: HeartHandshake,
        },
        {
          id: "users",
          label: "Pengguna Sistem",
          icon: Users,
        },
      ],
    },
    {
      title: "PENGAWASAN & MODERASI",
      items: [
        {
          id: "moderation",
          label: "Moderasi Peluang & Proposal",
          icon: ShieldAlert,
        },
        {
          id: "disputes",
          label: "Laporan & Sengketa",
          icon: Flag,
        },
        {
          id: "programs",
          label: "Pengawasan Program & Dana",
          icon: Activity,
          count: counts?.flaggedPrograms,
        },
        {
          id: "impact",
          label: "Suara Warga & Dampak ESG",
          icon: MessageSquareHeart,
        },
      ],
    },
    {
      title: "SISTEM & TATA KELOLA",
      items: [
        {
          id: "system",
          label: "Sistem, AI & Log Audit",
          icon: ScrollText,
        },
      ],
    },
  ];

  const handleItemClick = (id: AdminNavMenu) => {
    onSelectMenu(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-[#0A2558] border-r border-[#DBEAFE]/80 select-none">
      {/* Header & Brand */}
      <div className="h-[74px] px-5 border-b border-[#DBEAFE]/80 flex items-center justify-between gap-2 shrink-0">
        <AppLogo size="md" theme="light" subtitle="Platform Oversight" className="min-w-0 flex-1" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup Menu"
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0A2558] hover:bg-[#EDF6FF] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1765F5]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 pb-8 space-y-6">
        {sections.map((section) => (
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
                        aria-hidden="true"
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

      {/* Footer Logout di Sudut Kiri Bawah */}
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
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

