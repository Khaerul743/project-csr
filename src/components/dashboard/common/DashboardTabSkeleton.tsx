"use client";

import React from "react";

export function DashboardTabSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Memuat halaman">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#EDF6FF] border border-[#CBE7FD]" />
          <div className="space-y-2">
            <div className="h-5 w-48 rounded-lg bg-[#EDF6FF]" />
            <div className="h-3.5 w-72 rounded-lg bg-[#F4F9FF]" />
          </div>
        </div>
        <div className="h-11 w-40 rounded-full bg-[#EDF6FF]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-3xl bg-white border border-[#DBEAFE] p-5 space-y-3"
          >
            <div className="h-3.5 w-28 rounded bg-[#EDF6FF]" />
            <div className="h-7 w-24 rounded bg-[#F4F9FF]" />
          </div>
        ))}
      </div>

      <div className="h-64 rounded-3xl bg-white border border-[#DBEAFE]" />
    </div>
  );
}

