"use client";

import React from "react";
import Image from "next/image";
import { FilledKpiIcon } from "@/components/dashboard/common/FilledKpiIcons";
import {
  LayoutDashboard,
  Target,
  TrendingUp,
  Activity,
  HeartHandshake,
  FileText,
  Users,
  Building2,
  Sparkles,
  ChevronDown,
  ArrowRight,
  Bell,
  HelpCircle,
  LogOut,
  FolderKanban,
  Coins,
  ShieldCheck,
  Compass,
} from "lucide-react";

export function DashboardTabletCanvas() {
  return (
    <div className="w-full bg-[#F4F7FC] text-left flex font-sans select-none overflow-hidden text-[#1E293B]">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR (Persis seperti Sidebar SIPENA di Dashboard)               */}
      {/* ========================================================================= */}
      <aside className="w-48 sm:w-56 bg-white border-r border-slate-200/80 p-3 sm:p-3.5 hidden md:flex flex-col justify-between shrink-0 select-none">
        <div className="space-y-4">
          {/* Logo & Company Name */}
          <div className="flex items-center gap-2 px-1">
            <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
              <Image
                src="/images/sipena-feather-logo.png"
                alt="SIPENA"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 leading-none">
                <span className="font-extrabold text-sm text-[#0A2558] tracking-tight">
                  SÍPENA
                </span>
              </div>
              <span className="text-[9px] text-slate-400 font-medium truncate block leading-tight pt-0.5">
                PT Samudra Energi Nusantara
              </span>
            </div>
          </div>

          {/* Navigation Section 1: Pengawasan Eksekutif */}
          <div className="space-y-1">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider px-2 block">
              Pengawasan Eksekutif
            </span>
            <div className="space-y-0.5 pt-0.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-bold bg-[#10519B] text-white shadow-2xs whitespace-nowrap">
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>Ringkasan</span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <div className="flex items-center gap-2 min-w-0">
                  <FolderKanban className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="whitespace-nowrap">Pengawasan Program</span>
                </div>
                <span className="px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-600 font-bold text-[8px] border border-blue-200/60 shrink-0">
                  2
                </span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Coins className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Pengawasan Anggaran</span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Evaluasi Kinerja Mitra</span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Activity className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Suara Warga &amp; Sentimen</span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Laporan &amp; Dampak ESG</span>
              </div>
            </div>
          </div>

          {/* Navigation Section 2: Inisiatif & Mitra */}
          <div className="space-y-1">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider px-2 block">
              Inisiatif &amp; Mitra
            </span>
            <div className="space-y-0.5 pt-0.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Compass className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Katalog Peluang CSR</span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Eksplorasi Mitra</span>
              </div>
            </div>
          </div>

          {/* Navigation Section 3: Konsultasi Strategis */}
          <div className="space-y-1">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider px-2 block">
              Konsultasi Strategis
            </span>
            <div className="space-y-0.5 pt-0.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>AI CSR Advisor</span>
              </div>
            </div>
          </div>

          {/* Navigation Section 4: Tata Kelola Korporat */}
          <div className="space-y-1">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider px-2 block">
              Tata Kelola Korporat
            </span>
            <div className="space-y-0.5 pt-0.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Anggota Tim</span>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Profil Perusahaan</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Footer Logout */}
        <div className="pt-3 border-t border-slate-100 flex items-center gap-2 px-1">
          <div className="w-6 h-6 rounded-full bg-[#0A2558] text-white text-[9px] font-extrabold flex items-center justify-center shrink-0">
            B
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600 hover:text-rose-600 transition-colors">
            <LogOut className="w-3 h-3 text-slate-400" />
            <span>Keluar dari akun</span>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN DASHBOARD CONTENT AREA                                            */}
      {/* ========================================================================= */}
      <main className="flex-1 bg-[#F4F7FC]/70 p-3 sm:p-4 lg:p-5 space-y-3 sm:space-y-3.5 overflow-hidden flex flex-col justify-between">
        {/* Top Breadcrumb & User Bar */}
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200/60">
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>Pengawasan Eksekutif</span>
            <span className="text-slate-300 font-bold">&gt;</span>
            <span className="font-extrabold text-[#0A2558]">Ringkasan Eksekutif</span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-7 h-7 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 shadow-2xs">
              <Bell className="w-3.5 h-3.5 text-amber-500" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 absolute top-1.5 right-1.5 ring-2 ring-white" />
            </div>

            <div className="w-7 h-7 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-400 shadow-2xs">
              <HelpCircle className="w-3.5 h-3.5" />
            </div>

            <div className="flex items-center gap-2 pl-1">
              <div className="w-7 h-7 rounded-full bg-[#0A2558] text-white font-extrabold text-[10px] flex items-center justify-center shadow-xs shrink-0">
                B
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-[11px] font-extrabold text-[#0A2558]">Budi Santoso</p>
                <p className="text-[9px] text-slate-400 font-semibold uppercase">MANAGEMENT</p>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
            </div>
          </div>
        </div>

        {/* Hero Welcome Banner (Dengan Karakter 3D Eksekutif Asli & Latar Gedung) */}
        <div className="relative rounded-2xl bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] text-white p-3.5 sm:p-4.5 overflow-hidden shadow-xs border border-[#2B7CBD]/40 flex items-center justify-between min-h-[125px] sm:min-h-[145px]">
          {/* Latar Belakang Gedung Perusahaan */}
          <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[50%] pointer-events-none select-none overflow-hidden opacity-25 mix-blend-luminosity">
            <Image
              src="/images/overview/executive-banner-building.jpg"
              alt=""
              fill
              className="object-cover object-right"
              sizes="350px"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1067A9] via-[#0E60A1]/85 to-transparent" />
          </div>

          {/* Ambient Glow */}
          <div
            aria-hidden="true"
            className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-[#38BDF8]/20 blur-2xl pointer-events-none"
          />

          {/* Konten Teks & Tombol */}
          <div className="relative z-10 max-w-[65%] sm:max-w-md space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
                <span>Halo, Budi Santoso</span>
                <span role="img" aria-label="Melambai">👋</span>
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-white/20 text-white/95 border border-white/25 backdrop-blur-xs">
                Minggu, 29 November 2026
              </span>
            </div>

            <p className="text-[9.5px] sm:text-[11px] text-blue-100/90 leading-tight font-normal line-clamp-2">
              Semoga hari Anda produktif! Pantau alokasi pagu, efektivitas serapan anggaran, dan akuntabilitas dampak program CSR perusahaan Anda hari ini.
            </p>

            <div className="pt-0.5">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white text-[#0E60A1] text-[10px] font-bold shadow-2xs hover:bg-blue-50 transition cursor-pointer"
              >
                <span>Lihat Detail Portofolio Program</span>
                <ArrowRight className="w-3 h-3 text-[#0E60A1]" />
              </button>
            </div>
          </div>

          {/* Karakter 3D Eksekutif Asli */}
          <div className="relative z-10 w-28 sm:w-36 md:w-44 h-auto shrink-0 self-end pointer-events-none -mb-3 sm:-mb-4">
            <Image
              src="/images/overview/executive-management-breakout.png"
              alt="Manajemen CSR"
              width={350}
              height={350}
              className="w-full h-auto object-contain drop-shadow-md align-bottom"
              priority
            />
          </div>
        </div>

        {/* 4 KPI Cards (Gradasi Biru SIPENA Seragam dengan Dashboard) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {/* KPI 1: Total Pagu CSR */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-blue-50/95">Total Pagu CSR</span>
              <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <FilledKpiIcon icon={TrendingUp} className="w-3 h-3 text-emerald-300" />
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-base sm:text-lg font-black text-white tabular-nums tracking-tight leading-none">
                Rp 95 Jt
              </div>
              <p className="text-[9px] text-blue-100/90 truncate">
                Alokasi resmi dari 2 program
              </p>
            </div>
          </div>

          {/* KPI 2: Realisasi Anggaran */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-blue-50/95">Realisasi Anggaran</span>
              <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <FilledKpiIcon icon={Activity} className="w-3 h-3 text-amber-300" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-1 leading-none">
                <span className="text-base sm:text-lg font-black text-white tabular-nums tracking-tight">
                  Rp 14 Jt
                </span>
                <span className="text-[8px] font-bold text-white bg-white/20 border border-white/30 px-1.5 py-0.5 rounded-full tabular-nums">
                  15.3%
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-black/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-200 via-white to-sky-100"
                  style={{ width: "15.3%" }}
                />
              </div>
              <p className="text-[9px] text-blue-100/90 truncate">
                Serapan terverifikasi terhadap pagu
              </p>
            </div>
          </div>

          {/* KPI 3: Program Berjalan */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-blue-50/95">Program Berjalan</span>
              <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <FilledKpiIcon icon={Target} className="w-3 h-3 text-sky-200" />
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="flex items-baseline gap-1 leading-none">
                <span className="text-base sm:text-lg font-black text-white tabular-nums tracking-tight">
                  0
                </span>
                <span className="text-[10px] font-semibold text-blue-100/80">
                  / 2 program
                </span>
              </div>
              <p className="text-[9px] text-blue-100/90 truncate">
                1 program telah selesai
              </p>
            </div>
          </div>

          {/* KPI 4: Mitra Berkontrak */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 shadow-xs flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-blue-50/95">Mitra Berkontrak</span>
              <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <FilledKpiIcon icon={HeartHandshake} className="w-3 h-3 text-rose-300" />
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-base sm:text-lg font-black text-white tabular-nums tracking-tight leading-none">
                2
              </div>
              <p className="text-[9px] text-blue-100/90 truncate">
                Lembaga pelaksana program aktif
              </p>
            </div>
          </div>
        </div>

        {/* Filter Toolbar Mini */}
        <div className="flex items-center justify-between gap-2 text-[9.5px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="px-2 py-1 rounded-lg bg-white border border-slate-200/90 text-[#0A2558] font-semibold shadow-2xs flex items-center gap-1">
              <span>Semua Tahun</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </div>
            <div className="px-2 py-1 rounded-lg bg-white border border-slate-200/90 text-[#0A2558] font-semibold shadow-2xs flex items-center gap-1">
              <span>Semua Status</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </div>
            <div className="px-2 py-1 rounded-lg bg-white border border-slate-200/90 text-[#0A2558] font-semibold shadow-2xs flex items-center gap-1">
              <span>Semua Bidang</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </div>
          </div>
          <span className="text-[9.5px] font-medium text-slate-400 shrink-0">
            2 dari 2 program
          </span>
        </div>

        {/* Bento Grid: Tren Anggaran & Status Program CSR */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3">
          {/* Kartu Kiri: Tren Alokasi vs Realisasi (7 Cols) */}
          <div className="sm:col-span-7 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[11px] sm:text-xs font-bold text-[#0A2558] leading-tight">
                    Tren Alokasi vs Realisasi
                  </h3>
                  <p className="text-[8.5px] text-slate-400 leading-tight">
                    Perbandingan komitmen anggaran terhadap dana terealisasi
                  </p>
                </div>
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-[8.5px] font-bold">
                  <span className="px-1.5 py-0.5 rounded-md bg-[#0A2558] text-white shadow-2xs">
                    Tahunan
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md text-slate-500">
                    Bulanan
                  </span>
                </div>
              </div>

              {/* Legend Indicator */}
              <div className="flex items-center gap-3 pt-1 text-[8.5px] font-medium">
                <span className="flex items-center gap-1 text-[#0A2558]">
                  <span className="w-2 h-2 rounded-full bg-[#10519B]" />
                  Alokasi
                </span>
                <span className="flex items-center gap-1 text-[#059669]">
                  <span className="w-2 h-2 rounded-full bg-[#059669]" />
                  Realisasi
                </span>
              </div>
            </div>

            {/* Visual Mini Chart Bars */}
            <div className="pt-1">
              <div className="h-20 sm:h-24 flex items-end justify-between gap-2 px-2 border-b border-slate-100 pb-1">
                {/* Y-Axis Indicator */}
                <div className="h-full flex flex-col justify-between text-[7.5px] text-slate-400 tabular-nums pb-0.5">
                  <span>Rp 100 Jt</span>
                  <span>Rp 75 Jt</span>
                  <span>Rp 50 Jt</span>
                  <span>Rp 0</span>
                </div>

                {/* 2026 Dual Comparative Bars */}
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end justify-center gap-1.5 h-16 sm:h-20">
                    {/* Alokasi (95 Jt - ~95%) */}
                    <div
                      className="w-5 sm:w-7 rounded-t-md bg-gradient-to-t from-[#10519B] to-[#38BDF8] shadow-xs"
                      style={{ height: "95%" }}
                      title="Alokasi Pagu: Rp 95 Jt"
                    />
                    {/* Realisasi (14 Jt - ~14%) */}
                    <div
                      className="w-5 sm:w-7 rounded-t-md bg-gradient-to-t from-[#059669] to-[#34D399] shadow-xs"
                      style={{ height: "14%" }}
                      title="Realisasi Anggaran: Rp 14 Jt"
                    />
                  </div>
                  <span className="text-[8.5px] font-bold text-[#0A2558]">
                    Tahun 2026
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Kartu Kanan: Status Program CSR (5 Cols) */}
          <div className="sm:col-span-5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2 flex flex-col justify-between">
            <div>
              <h3 className="text-[11px] sm:text-xs font-bold text-[#0A2558] leading-tight">
                Status Program CSR
              </h3>
              <p className="text-[8.5px] text-slate-400 leading-tight">
                Proporsi tahap pelaksanaan portofolio saat ini
              </p>
            </div>

            {/* Donut Chart & Legend Stack */}
            <div className="flex items-center gap-2.5 py-1">
              {/* Donut Circle SVG (Vector Crisp) */}
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Track */}
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="4"
                  />
                  {/* Arc 1: Persiapan (50% - Amber) */}
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="4"
                    strokeDasharray="44 88"
                    strokeDashoffset="0"
                  />
                  {/* Arc 2: Selesai (50% - Navy/Blue) */}
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#10519B"
                    strokeWidth="4"
                    strokeDasharray="44 88"
                    strokeDashoffset="-44"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
                  <span className="text-xs font-black text-[#0A2558]">2</span>
                  <span className="text-[7px] text-slate-400 font-semibold">Program</span>
                </div>
              </div>

              {/* Status List */}
              <div className="flex-1 space-y-1 text-[8.5px]">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Sedang Berjalan
                  </span>
                  <span className="font-bold tabular-nums">0 (0%)</span>
                </div>
                <div className="flex items-center justify-between text-[#0A2558]">
                  <span className="flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Persiapan
                  </span>
                  <span className="font-bold tabular-nums">1 (50%)</span>
                </div>
                <div className="flex items-center justify-between text-[#0A2558]">
                  <span className="flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10519B]" />
                    Selesai
                  </span>
                  <span className="font-bold tabular-nums">1 (50%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
