"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { DashboardTabletCanvas } from "./DashboardTabletCanvas";

export function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-14 lg:pb-32 bg-gradient-to-b from-[#F8FBFF] via-[#EDF6FF] via-25% via-[#D6EAFF] via-50% to-[#6DB7F5]"
    >
      {/* ========================================================================= */}
      {/* 1. ATMOSPHERIC SKY & CLOUD LIGHTING (PERFECTION ACCORDING TO SPEC)         */}
      {/* ========================================================================= */}
      {/* Realistic Subtle Cloud Textures on Edges */}
      <div className="absolute inset-0 pointer-events-none select-none -z-10 overflow-hidden">
        {/* Soft Cloud Flanks Layer */}
        <div className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none">
          <Image
            src="/images/hero-sky-bg.jpg"
            alt="Atmospheric Clouds"
            fill
            priority
            className="object-cover object-top"
            quality={95}
          />
        </div>

        {/* Top Airy Clean Luminous Overlay (Almost White Upper Section) */}
        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-[#F8FBFF] via-[#F8FBFF]/90 via-45% to-transparent pointer-events-none" />

        {/* Saturated Powder & Sky Blue Radial Emphasis around Dashboard Mockup */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/4 w-[750px] sm:w-[1000px] h-[520px] bg-gradient-to-r from-[#A9D5FF]/40 via-[#6DB7F5]/50 to-[#A9D5FF]/40 rounded-full blur-3xl pointer-events-none" />

        {/* Ambient Organic Light Curves on Left and Right Flanks */}
        <div className="absolute top-28 -left-20 w-80 sm:w-96 h-80 sm:h-96 rounded-full bg-white/60 blur-3xl pointer-events-none" />
        <div className="absolute top-36 -right-24 w-80 sm:w-[420px] h-80 sm:h-[420px] rounded-full bg-white/60 blur-3xl pointer-events-none" />
      </div>

      {/* ========================================================================= */}
      {/* 2. HERO CONTENT: CENTERED HEADLINE, SUBHEAD & DUAL ACTION BUTTONS         */}
      {/* ========================================================================= */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
        {/* Main Headline (Authoritative Navy, Balanced & Bold) */}
        <ScrollReveal animation="fade-up" delay={40}>
          <h1
            className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-extrabold text-[#102B58] tracking-tight leading-[1.18] max-w-3xl mx-auto pt-1 sm:pt-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Petakan Kebutuhan,
            <span className="block">Pantau Perubahan.</span>
          </h1>
        </ScrollReveal>

        {/* Subheadline (Airy & Legible) */}
        <ScrollReveal animation="fade-up" delay={80}>
          <p className="mt-3.5 sm:mt-4 text-xs sm:text-sm lg:text-[15px] text-slate-600 max-w-xl mx-auto font-normal leading-relaxed">
            Satu platform terintegrasi untuk merencanakan, mengelola, dan mengevaluasi program CSR berbasis kebutuhan serta dampak nyata.
          </p>
        </ScrollReveal>

        {/* Dual Action CTAs (Vibrant Blue Gradient + Translucent Light Button) */}
        <ScrollReveal animation="fade-up" delay={120}>
          <div className="mt-6 sm:mt-7.5 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5">
            {/* Primary Button: Jelajahi SIPENA (Scroll ke bagian Tentang Kami) */}
            <a
              href="#tentang-kami"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("tentang-kami")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 hover:scale-105 px-7 sm:px-8 py-3 rounded-full shadow-lg shadow-[#10519B]/30 hover:shadow-xl hover:shadow-[#10519B]/45 transition-all cursor-pointer"
            >
              Jelajahi SIPENA
            </a>

            {/* Secondary Button: Masuk ke Platform (Translucent Ice-Blue / White Pill) */}
            <Link href="/login">
              <button
                type="button"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-white/85 hover:bg-white backdrop-blur-md text-[#102B58] text-xs sm:text-sm font-bold border border-white/90 shadow-md shadow-slate-200/50 hover:shadow-lg hover:scale-105 transition-all cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] shrink-0" />
                <span>Masuk ke Platform</span>
              </button>
            </Link>
          </div>
        </ScrollReveal>

        {/* ========================================================================= */}
        {/* 3. 3D PERSPECTIVE DASHBOARD SHOWCASE (DEVICE FRAME & LIVE PREVIEW)        */}
        {/* ========================================================================= */}
        <ScrollReveal animation="zoom-in" delay={180} duration={800} className="w-full">
          <div className="relative mt-8 sm:mt-10 max-w-5xl mx-auto px-2 sm:px-4 [perspective:1400px]">
            {/* Secondary angled mockup peeking from the left (Depth perspective layer) */}
            <div className="absolute -left-8 sm:-left-14 top-14 w-60 sm:w-72 h-[380px] bg-[#17181C] rounded-[28px] p-2.5 shadow-2xl border border-white/40 hidden md:block opacity-60 -rotate-[8deg] translate-y-8 pointer-events-none select-none z-0">
              <div className="w-full h-full bg-[#F0F4FC] rounded-[20px] p-4 flex flex-col justify-between overflow-hidden">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-[#0875D1]" />
                    <span className="text-xs font-bold text-[#17233C]">SIPENA Mobile</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl shadow-xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Verifikasi Cepat</span>
                    <p className="text-xs font-extrabold text-[#059669]">4 Laporan Siap Disetujui</p>
                  </div>
                </div>
                <div className="h-28 bg-white rounded-xl shadow-xs p-2 flex items-end justify-between gap-1">
                  <div className="w-1/4 h-12 bg-slate-200 rounded-t-md" />
                  <div className="w-1/4 h-18 bg-slate-200 rounded-t-md" />
                  <div className="w-1/4 h-24 bg-[#0875D1] rounded-t-md" />
                  <div className="w-1/4 h-14 bg-slate-200 rounded-t-md" />
                </div>
              </div>
            </div>

            {/* Main Primary Tablet/Device Mockup */}
            <div className="relative z-10 bg-[#17181C] rounded-[28px] sm:rounded-[38px] p-2 sm:p-3.5 shadow-2xl shadow-blue-500/25 border border-white/60 ring-1 ring-black/15 overflow-hidden transition-transform duration-500 hover:[transform:rotateX(0deg)] [transform:rotateX(4deg)]">
              {/* Device Frame Camera Sensor */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-14 sm:w-20 h-1.5 sm:h-2 rounded-full bg-white/10 z-30" />

              {/* Inside Dashboard Screen Canvas (UI Vektor Native Tajam & Jernih) */}
              <div className="relative bg-white rounded-[20px] sm:rounded-[28px] overflow-hidden border border-[#E0E7F1] shadow-inner w-full">
                <DashboardTabletCanvas />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Seamless Full-Width Bottom Gradient Fade into Next Section */}
      <div className="absolute bottom-0 inset-x-0 h-32 sm:h-48 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-10" />
    </section>
  );
}
