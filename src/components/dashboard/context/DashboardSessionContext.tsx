"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "../Navbar";
import { StagingOnboardingView } from "../staging/StagingOnboardingView";
import { UserProfileData } from "../UserProfileModal";

interface DashboardSessionContextValue {
  user: UserProfileData | null;
  organizationName: string | null;
  setOrganizationName: (name: string | null) => void;
  isLoading: boolean;
  onLogout: () => void;
  onProfileUpdated: (updatedUser: UserProfileData) => void;
  onRoleUpdated: (updatedUser: UserProfileData) => void;
}

const DashboardSessionContext = createContext<DashboardSessionContextValue | null>(null);
const ORG_NAME_STORAGE_KEY = "sipena_org_name";

export function DashboardSessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [organizationName, setOrganizationNameState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setOrganizationName = useCallback((name: string | null) => {
    setOrganizationNameState(name);
    if (typeof window !== "undefined") {
      if (name) {
        localStorage.setItem(ORG_NAME_STORAGE_KEY, name);
      } else {
        localStorage.removeItem(ORG_NAME_STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const savedUser = localStorage.getItem("user");
    const savedOrgName = localStorage.getItem(ORG_NAME_STORAGE_KEY);

    if (savedOrgName) {
      setOrganizationNameState(savedOrgName);
    }

    if (!token) {
      router.replace("/login");
      setIsLoading(false);
      return;
    }

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        // fallback
      }
    }

    const fetchProfileAndOrg = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
          localStorage.removeItem(ORG_NAME_STORAGE_KEY);
          router.replace("/login");
          return;
        }

        if (res.ok) {
          const json = await res.json();
          const fetchedUser = json.data as UserProfileData | undefined;
          if (fetchedUser) {
            setUser(fetchedUser);
            localStorage.setItem("user", JSON.stringify(fetchedUser));

            if (fetchedUser.role === "MANAGEMENT" || fetchedUser.role === "CSR_ADMIN") {
              fetch("/api/companies/current", {
                headers: { Authorization: `Bearer ${token}` },
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((orgJson) => {
                  const orgName = orgJson?.data?.name;
                  if (orgName) setOrganizationName(orgName);
                })
                .catch(() => {});
            } else if (fetchedUser.role === "PARTNER_ADMIN") {
              fetch("/api/partners/current", {
                headers: { Authorization: `Bearer ${token}` },
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((orgJson) => {
                  const orgName = orgJson?.data?.name;
                  if (orgName) setOrganizationName(orgName);
                })
                .catch(() => {});
            }
          }
        }
      } catch {
        // Keep cached user when offline
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileAndOrg();
  }, [router, setOrganizationName]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    localStorage.removeItem(ORG_NAME_STORAGE_KEY);
    document.cookie = "token=; path=/; max-age=0";
    router.push("/login");
  }, [router]);

  const handleRoleUpdated = useCallback((updatedUser: UserProfileData) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  const handleProfileUpdated = useCallback((updatedUser: UserProfileData) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  if (user?.role === "STAGING") {
    return (
      <div className="min-h-screen bg-[#F9F9FB] flex flex-col font-sans">
        <Navbar user={user} onLogout={handleLogout} onProfileUpdated={handleProfileUpdated} />
        <main className="flex-1">
          <StagingOnboardingView user={user} onRoleUpdated={handleRoleUpdated} />
        </main>
      </div>
    );
  }

  return (
    <DashboardSessionContext.Provider
      value={{
        user,
        organizationName,
        setOrganizationName,
        isLoading,
        onLogout: handleLogout,
        onProfileUpdated: handleProfileUpdated,
        onRoleUpdated: handleRoleUpdated,
      }}
    >
      {children}
    </DashboardSessionContext.Provider>
  );
}

export function useDashboardSession(): DashboardSessionContextValue {
  const ctx = useContext(DashboardSessionContext);
  if (!ctx) {
    throw new Error("useDashboardSession must be used inside DashboardSessionProvider");
  }
  return ctx;
}

