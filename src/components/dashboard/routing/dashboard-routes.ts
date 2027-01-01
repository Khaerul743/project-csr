"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { CompanyNavMenu } from "../Sidebar";
import type { PartnerNavMenu } from "../partner/types";
import type { AdminNavMenu } from "../admin/types";

export const COMPANY_MENU_SET = new Set<CompanyNavMenu>([
  "overview",
  "chat",
  "opportunities",
  "partners",
  "proposals",
  "collaborations",
  "conversations",
  "programs",
  "finances",
  "partner-performance",
  "sentiment",
  "analytics",
  "team",
  "templates",
  "profile",
]);

export const PARTNER_MENU_SET = new Set<PartnerNavMenu>([
  "overview",
  "chat",
  "explore",
  "invitations",
  "proposals",
  "collaborations",
  "conversations",
  "programs",
  "analytics",
  "profile",
]);

export const ADMIN_MENU_SET = new Set<AdminNavMenu>([
  "overview",
  "companies",
  "partners",
  "users",
  "moderation",
  "disputes",
  "programs",
  "impact",
  "system",
]);

export function getDefaultDashboardPath(role?: string | null): string {
  return role === "SUPER_ADMIN" ? "/dashboard/admin/overview" : "/dashboard/overview";
}

export function getMenuHref(menu: string, role?: string | null): string {
  if (role === "SUPER_ADMIN") {
    return `/dashboard/admin/${menu}`;
  }
  return `/dashboard/${menu}`;
}

const MANAGEMENT_RESTRICTED_MENUS = new Set([
  "proposals",
  "collaborations",
  "conversations",
  "templates",
]);

export function isValidDashboardPath(
  pathname: string | null,
  role?: string | null
): boolean {
  if (!pathname || !role) return false;
  const trimmed = pathname.replace(/\/+$/, "");

  if (role === "SUPER_ADMIN") {
    if (!trimmed.startsWith("/dashboard/admin/")) return false;
    const parts = trimmed.slice("/dashboard/admin/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      return ADMIN_MENU_SET.has(parts[0] as AdminNavMenu);
    }
    if (parts.length === 2 && parts[0] === "programs") {
      return Boolean(parts[1]);
    }
    return false;
  }

  if (!trimmed.startsWith("/dashboard/")) return false;
  const parts = trimmed.slice("/dashboard/".length).split("/").filter(Boolean);
  if (parts.length === 0) return false;

  const menu = parts[0];

  if (role === "PARTNER_ADMIN") {
    if (!PARTNER_MENU_SET.has(menu as PartnerNavMenu)) return false;
    if (parts.length === 1) return true;
    if (menu === "explore") {
      return parts.length === 2 || (parts.length === 3 && parts[2] === "apply");
    }
    if (menu === "partners" || menu === "proposals" || menu === "collaborations" || menu === "programs") {
      return parts.length === 2;
    }
    return false;
  }

  if (role === "MANAGEMENT" || role === "CSR_ADMIN") {
    if (!COMPANY_MENU_SET.has(menu as CompanyNavMenu)) return false;
    if (role === "MANAGEMENT" && MANAGEMENT_RESTRICTED_MENUS.has(menu)) return false;
    if (parts.length === 1) return true;
    if (menu === "opportunities") {
      if (role === "MANAGEMENT") {
        return parts.length === 2 && parts[1] !== "new";
      }
      return (
        (parts.length === 2 && (parts[1] === "new" || Boolean(parts[1]))) ||
        (parts.length === 3 && parts[2] === "edit")
      );
    }
    if (menu === "partners" || menu === "proposals" || menu === "collaborations" || menu === "programs") {
      return parts.length === 2;
    }
    return false;
  }

  return false;
}

export interface DashboardSubRoute {
  menu: string;
  entityId: string | null;
  action: "new" | "edit" | "apply" | "detail" | null;
}

export function resolveSubRouteFromPathname(
  pathname: string | null,
  role?: string | null
): DashboardSubRoute {
  const menu = resolveMenuFromPathname(pathname, role);
  if (!pathname) {
    return { menu, entityId: null, action: null };
  }

  const trimmed = pathname.replace(/\/+$/, "");
  const prefix = role === "SUPER_ADMIN" ? `/dashboard/admin/${menu}/` : `/dashboard/${menu}/`;
  if (!trimmed.startsWith(prefix)) {
    return { menu, entityId: null, action: null };
  }

  const rest = trimmed.slice(prefix.length).split("/").filter(Boolean);
  if (rest.length === 0) {
    return { menu, entityId: null, action: null };
  }
  if (rest[0] === "new") {
    return { menu, entityId: null, action: "new" };
  }
  if (rest[1] === "edit") {
    return { menu, entityId: rest[0], action: "edit" };
  }
  if (rest[1] === "apply") {
    return { menu, entityId: rest[0], action: "apply" };
  }
  return { menu, entityId: rest[0], action: "detail" };
}

export function resolveMenuFromPathname(pathname: string | null, role?: string | null): string {
  if (!pathname) return "overview";

  const trimmed = pathname.replace(/\/+$/, "");
  if (role === "SUPER_ADMIN") {
    const adminPrefix = "/dashboard/admin/";
    if (trimmed.startsWith(adminPrefix)) {
      const seg = trimmed.slice(adminPrefix.length).split("/")[0];
      if (ADMIN_MENU_SET.has(seg as AdminNavMenu)) {
        return seg;
      }
    }
    return "overview";
  }

  const prefix = "/dashboard/";
  if (trimmed.startsWith(prefix)) {
    const seg = trimmed.slice(prefix.length).split("/")[0];
    if (role === "PARTNER_ADMIN" && PARTNER_MENU_SET.has(seg as PartnerNavMenu)) {
      return seg;
    }
    if ((role === "MANAGEMENT" || role === "CSR_ADMIN") && COMPANY_MENU_SET.has(seg as CompanyNavMenu)) {
      return seg;
    }
  }

  return "overview";
}

/**
 * Synchronizes active dashboard menu state with Next.js App Router URLs
 * so browser back/forward, F5 refresh, and deep links preserve the active view.
 */
export function useSyncedDashboardMenu<T extends string>(
  role: string,
  defaultMenu: T
): [T, (nextMenu: T | ((prev: T) => T)) => void] {
  const pathname = usePathname();
  const router = useRouter();

  const [activeMenu, setActiveMenuState] = useState<T>(() => {
    const resolved = resolveMenuFromPathname(pathname, role);
    return (resolved || defaultMenu) as T;
  });

  useEffect(() => {
    const resolved = resolveMenuFromPathname(pathname, role) as T;
    setActiveMenuState((prev) => (prev === resolved ? prev : resolved));
  }, [pathname, role]);

  const setActiveMenu = useCallback(
    (nextMenuOrUpdater: T | ((prev: T) => T)) => {
      const nextMenu =
        typeof nextMenuOrUpdater === "function"
          ? (nextMenuOrUpdater as (prev: T) => T)(activeMenu)
          : nextMenuOrUpdater;

      setActiveMenuState(nextMenu);
      const targetHref = getMenuHref(nextMenu, role);
      const normalizedCurrent = (pathname || "").replace(/\/+$/, "");
      if (normalizedCurrent !== targetHref) {
        router.push(targetHref);
      }
    },
    [activeMenu, pathname, role, router]
  );

  return [activeMenu, setActiveMenu];
}
