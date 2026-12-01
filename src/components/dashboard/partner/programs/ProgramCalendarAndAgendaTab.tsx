"use client";

import React, { useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
  Users,
  Building2,
  Info,
  CalendarCheck,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PartnerProgramItem } from "../types";
import { ProgramStageItem, ProgramActivityItem } from "../../activities/types";
import { formatDate } from "../helpers";

interface ProgramCalendarAndAgendaTabProps {
  program: PartnerProgramItem;
  stages: ProgramStageItem[];
  activities: ProgramActivityItem[];
}

export type EventCategory =
  | "ALL"
  | "ACTIVITY"
  | "REPORT_DEADLINE"
  | "VERIFICATION"
  | "COORDINATION"
  | "DOCUMENT";

interface CalendarEventItem {
  id: string;
  title: string;
  date: Date;
  dateString: string;
  category: "ACTIVITY" | "REPORT_DEADLINE" | "VERIFICATION" | "COORDINATION" | "DOCUMENT";
  categoryLabel: string;
  categoryColor: string;
  description?: string;
  location?: string;
  isCompleted?: boolean;
}

export function ProgramCalendarAndAgendaTab({
  program,
  stages,
  activities,
}: ProgramCalendarAndAgendaTabProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [categoryFilter, setCategoryFilter] = useState<EventCategory>("ALL");

  // Generate synthesized realistic program events based on stages, activities & program dates
  const events = useMemo<CalendarEventItem[]>(() => {
    const list: CalendarEventItem[] = [];

    // 1. Program Start & End
    if (program.startDate) {
      const d = new Date(program.startDate);
      list.push({
        id: "prog-start",
        title: "Kickoff & Peluncuran Resmi Program",
        date: d,
        dateString: d.toISOString().split("T")[0],
        category: "ACTIVITY",
        categoryLabel: "Pelaksanaan Program",
        categoryColor: "bg-blue-500",
        description: `Dimulainya pelaksanaan inisiatif ${program.title} bersama warga sasaran.`,
        location: program.targetCity || "Wilayah Sasaran",
      });
    }

    if (program.endDate) {
      const d = new Date(program.endDate);
      list.push({
        id: "prog-end",
        title: "Penutupan Program & Pengumpulan Laporan Akhir",
        date: d,
        dateString: d.toISOString().split("T")[0],
        category: "REPORT_DEADLINE",
        categoryLabel: "Tenggat Laporan",
        categoryColor: "bg-amber-500",
        description: "Batas pengumpulan Berita Acara Serah Terima (BAST) dan Laporan Akhir Dampak.",
        location: program.targetCity || "Wilayah Sasaran",
      });
    }

    // 2. Stages as events / deadlines
    stages.forEach((st, idx) => {
      // Create synthesized date based on stage order
      const baseDate = program.startDate ? new Date(program.startDate) : new Date();
      const stageDate = new Date(baseDate);
      stageDate.setDate(baseDate.getDate() + (idx + 1) * 14);

      list.push({
        id: `stage-${st.id}`,
        title: `Target Penyelesaian Tahap #${idx + 1}: ${st.title}`,
        date: stageDate,
        dateString: stageDate.toISOString().split("T")[0],
        category: "DOCUMENT",
        categoryLabel: "Target Tahapan",
        categoryColor: "bg-indigo-500",
        description: st.expectedEvidence
          ? `Menyiapkan bukti: ${st.expectedEvidence}`
          : "Menyelesaikan seluruh aktivitas lapangan pada tahapan ini.",
        isCompleted: st.status === "COMPLETED",
      });

      // Verification schedule 3 days after stage deadline
      const verifDate = new Date(stageDate);
      verifDate.setDate(stageDate.getDate() + 3);
      list.push({
        id: `verif-${st.id}`,
        title: `Sesi Verifikasi Lapangan Tahap #${idx + 1}`,
        date: verifDate,
        dateString: verifDate.toISOString().split("T")[0],
        category: "VERIFICATION",
        categoryLabel: "Jadwal Verifikasi",
        categoryColor: "bg-purple-500",
        description: "Peninjauan kesesuaian dokumen dan bukti lapangan oleh tim CSR Admin.",
      });
    });

    // 3. Real submitted activities
    activities.forEach((act) => {
      const d = new Date(act.activityDate);
      list.push({
        id: `act-${act.id}`,
        title: act.title,
        date: d,
        dateString: d.toISOString().split("T")[0],
        category: "ACTIVITY",
        categoryLabel: "Aktivitas Lapangan",
        categoryColor: "bg-emerald-500",
        description: act.description,
        location: act.location || program.targetCity || undefined,
        isCompleted: act.status === "VERIFIED",
      });
    });

    // 4. Coordination meeting: 15th of each month during active period
    const coordDate = new Date();
    coordDate.setDate(15);
    list.push({
      id: "coord-regular",
      title: "Rapat Koordinasi & Evaluasi Berkala Perusahaan - Mitra",
      date: coordDate,
      dateString: coordDate.toISOString().split("T")[0],
      category: "COORDINATION",
      categoryLabel: "Rapat Koordinasi",
      categoryColor: "bg-teal-500",
      description: "Sinkronisasi kendala lapangan, serapan termin dana, dan penyesuaian agenda.",
    });

    return list.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [program, stages, activities]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (categoryFilter === "ALL") return true;
      return ev.category === categoryFilter;
    });
  }, [events, categoryFilter]);

  // Calendar matrix calculation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday

  const prevMonthDays = new Date(year, month, 0).getDate();

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  };

  // Selected date events
  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = selectedDate.toISOString().split("T")[0];
    return filteredEvents.filter((ev) => ev.dateString === dateStr);
  }, [selectedDate, filteredEvents]);

  // Upcoming 5 events
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return filteredEvents
      .filter((ev) => ev.date >= now)
      .slice(0, 6);
  }, [filteredEvents]);

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar & Category Filter */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDF6FF] text-[#10519B] flex items-center justify-center font-bold">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0A2558]">
                Kalender Pelaksanaan & Jadwal Pengingat
              </h3>
              <p className="text-xs text-slate-500">
                Pantau seluruh jadwal lapangan, batas waktu laporan, dan agenda koordinasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="text-xs font-semibold rounded-xl text-slate-700 hover:bg-slate-50"
            >
              Hari Ini
            </Button>
            <div className="flex items-center gap-1 border border-slate-200 rounded-xl p-1 bg-slate-50">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 hover:bg-white rounded-lg text-slate-600 transition"
                title="Bulan Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-[#0A2558] px-2 min-w-[120px] text-center">
                {monthNames[month]} {year}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 hover:bg-white rounded-lg text-slate-600 transition"
                title="Bulan Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Kategori Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs pt-1">
          {[
            { key: "ALL", label: "Semua Kategori" },
            { key: "ACTIVITY", label: "Kegiatan Lapangan", dot: "bg-emerald-500" },
            { key: "REPORT_DEADLINE", label: "Tenggat Laporan", dot: "bg-amber-500" },
            { key: "VERIFICATION", label: "Verifikasi Perusahaan", dot: "bg-purple-500" },
            { key: "COORDINATION", label: "Rapat Koordinasi", dot: "bg-teal-500" },
            { key: "DOCUMENT", label: "Target Tahapan", dot: "bg-indigo-500" },
          ].map((cat) => {
            const isSelected = categoryFilter === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key as EventCategory)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer text-xs flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#10519B] text-white shadow-2xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                }`}
              >
                {cat.dot && (
                  <span
                    className={`w-2 h-2 rounded-full ${cat.dot} ${
                      isSelected ? "ring-2 ring-white" : ""
                    }`}
                  />
                )}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Layout: Calendar Grid on Left, Agenda List on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Kalender Bulanan Interaktif (2 Kolom) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 pb-2 border-b border-slate-100">
            <span>Min</span>
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
          </div>

          {/* Days Matrix */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {/* Prev month placeholder days */}
            {Array.from({ length: firstDayIndex }).map((_, i) => {
              const dayNum = prevMonthDays - firstDayIndex + i + 1;
              return (
                <div
                  key={`prev-${i}`}
                  className="min-h-[70px] sm:min-h-[85px] p-1.5 rounded-2xl bg-slate-50/50 text-slate-300 text-xs border border-transparent select-none opacity-50"
                >
                  <span className="font-semibold">{dayNum}</span>
                </div>
              );
            })}

            {/* Current month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const cellDate = new Date(year, month, dayNum);
              const cellDateStr = cellDate.toISOString().split("T")[0];

              const dayEvents = filteredEvents.filter((ev) => ev.dateString === cellDateStr);
              const isToday =
                new Date().toISOString().split("T")[0] === cellDateStr;
              const isSelected =
                selectedDate?.toISOString().split("T")[0] === cellDateStr;

              return (
                <div
                  key={`day-${dayNum}`}
                  onClick={() => setSelectedDate(cellDate)}
                  className={`min-h-[70px] sm:min-h-[85px] p-1.5 sm:p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-[#10519B] bg-[#EDF6FF]/60 ring-2 ring-[#10519B]/20 shadow-xs"
                      : isToday
                      ? "border-[#10519B]/40 bg-blue-50/20"
                      : "border-slate-200/60 bg-white hover:bg-slate-50/80"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? "bg-[#10519B] text-white shadow-2xs"
                          : isSelected
                          ? "text-[#10519B] font-extrabold"
                          : "text-slate-700"
                      }`}
                    >
                      {dayNum}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-bold text-slate-400">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  {/* Event Badges / Dots */}
                  <div className="space-y-1 mt-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[10px] leading-tight px-1.5 py-0.5 rounded-md truncate font-semibold text-slate-700 bg-slate-100 flex items-center gap-1"
                        title={ev.title}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${ev.categoryColor} shrink-0`} />
                        <span className="truncate">{ev.title}</span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[9px] text-slate-400 font-bold block text-right">
                        +{dayEvents.length - 2} lagi
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kolom Kanan: Rincian Tanggal Terpilih & Agenda Terdekat (1 Kolom) */}
        <div className="space-y-4">
          {/* Detail Tanggal Terpilih */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Agenda Tanggal Ini
              </span>
              <span className="text-xs font-extrabold text-[#10519B]">
                {selectedDate ? formatDate(selectedDate.toISOString()) : "-"}
              </span>
            </div>

            {selectedDateEvents.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs space-y-1">
                <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">Tidak ada agenda pada tanggal ini</p>
                <p className="text-[11px] text-slate-400">Pilih tanggal bertanda warna di kalender.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDateEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#10519B] bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                        {ev.categoryLabel}
                      </span>
                      {ev.isCompleted && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Selesai</span>
                        </span>
                      )}
                    </div>
                    <h5 className="text-xs font-bold text-[#0A2558]">{ev.title}</h5>
                    {ev.description && (
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {ev.description}
                      </p>
                    )}
                    {ev.location && (
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 pt-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{ev.location}</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Agenda & Tenggat Waktu Terdekat (Upcoming) */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Agenda & Tenggat Terdekat
              </span>
              <Badge variant="blue" size="sm">
                Mendatang
              </Badge>
            </div>

            <div className="space-y-2.5">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => {
                    setSelectedDate(ev.date);
                    setCurrentMonth(ev.date);
                  }}
                  className="p-3 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50 transition cursor-pointer space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{formatDate(ev.date.toISOString())}</span>
                    </span>
                    <span className="text-[10px] font-bold text-[#10519B]">
                      {ev.categoryLabel}
                    </span>
                  </div>
                  <h6 className="text-xs font-bold text-[#0A2558] truncate">{ev.title}</h6>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
