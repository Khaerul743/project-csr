"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDashboardSession } from "@/components/dashboard/context/DashboardSessionContext";
import { RoleDashboardView } from "@/components/dashboard/RoleDashboardView";
import {
  getDefaultDashboardPath,
  isValidDashboardPath,
} from "@/components/dashboard/routing/dashboard-routes";

export default function DashboardMenuCatchAllPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, onLogout, onProfileUpdated } = useDashboardSession();

  const isValid = user ? isValidDashboardPath(pathname, user.role) : true;

  useEffect(() => {
    if (user && !isValid) {
      router.replace(getDefaultDashboardPath(user.role));
    }
  }, [user, isValid, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9F9FB] text-slate-600 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1765F5] border-t-transparent rounded-full animate-spin" />
          <span>Memuat sesi Anda...</span>
        </div>
      </div>
    );
  }

  if (!user || !isValid) {
    return null;
  }

  return (
    <RoleDashboardView
      user={user}
      onLogout={onLogout}
      onProfileUpdated={onProfileUpdated}
    />
  );
}
