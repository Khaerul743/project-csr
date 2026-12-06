"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboardSession } from "@/components/dashboard/context/DashboardSessionContext";
import { getDefaultDashboardPath } from "@/components/dashboard/routing/dashboard-routes";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user } = useDashboardSession();

  useEffect(() => {
    if (user) {
      router.replace(getDefaultDashboardPath(user.role));
    }
  }, [router, user]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9FB] text-slate-600 text-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1765F5] border-t-transparent rounded-full animate-spin" />
        <span>Mengarahkan ke halaman dashboard...</span>
      </div>
    </div>
  );
}
