import React from "react";
import { DashboardSessionProvider } from "@/components/dashboard/context/DashboardSessionContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardSessionProvider>{children}</DashboardSessionProvider>;
}

