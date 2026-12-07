import React, { Suspense } from "react";
import { DashboardCatchAllClient } from "@/components/dashboard/routing/DashboardCatchAllClient";

function DashboardCatchAllFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9FB] text-slate-600 text-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1765F5] border-t-transparent rounded-full animate-spin" />
        <span>Memuat dashboard...</span>
      </div>
    </div>
  );
}

export default function DashboardMenuCatchAllPage() {
  return (
    <Suspense fallback={<DashboardCatchAllFallback />}>
      <DashboardCatchAllClient />
    </Suspense>
  );
}
