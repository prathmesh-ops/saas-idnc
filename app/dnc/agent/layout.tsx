"use client";

import { NotificationHandler } from "@/components/NotificationHandler";
import { ReactNode, useState, useLayoutEffect, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AgentLayout as AgentShell } from "@/components/agent/AgentLayout";
import { DashboardSkeleton } from "@/components/ui/skeleton-loader";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";

const routeConfig: Record<string, { title: string; activeView: string }> = {
  "/dnc/agent/dashboard": { title: "Agent Dashboard", activeView: "dashboard" },
  "/dnc/agent/add-entry": { title: "Add Entry", activeView: "add-entry" },
  "/dnc/agent/verify": { title: "Verify Numbers", activeView: "verify" },
  "/dnc/agent/my-entries": { title: "My Entries", activeView: "my-entries" },
  "/dnc/agent/deactivation-requests": { title: "Deactivation Requests", activeView: "deactivation-requests" },
  "/dnc/agent/training": { title: "My Training", activeView: "training" },
  "/dnc/agent/profile": { title: "My Profile", activeView: "profile" },
};

function getRouteConfig(pathname: string) {
  if (routeConfig[pathname]) return routeConfig[pathname];
  return { title: "Agent Dashboard", activeView: "dashboard" };
}

export default function AgentLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Defer usePathname usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    const token = localStorage.getItem("access_token");
    const userStr = localStorage.getItem("user");

    if (!token || !userStr) {
      router.replace("/dnc/login");
    } else {
      const user = JSON.parse(userStr);
      const isAgent = user.role_code === 'agent';
      
      if (!isAgent) {
        router.replace("/dnc/admin/dashboard");
      } else if (needsPasswordReset()) {
        router.replace("/dnc/change-password");
      } else {
        setAuthReady(true);
      }
    }
  }, [router]);

  if (!authReady || !mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
        <DashboardSkeleton />
      </div>
    );
  }

  const config = getRouteConfig(pathname);

  // Skip AgentShell for terms-acceptance page (it has its own header)
  const isTermsAcceptancePage = pathname === "/dnc/agent/terms-acceptance";

  return (
    <>
      <NotificationHandler />
      {isTermsAcceptancePage ? (
        children
      ) : (
        <AgentShell title={config.title} activeView={config.activeView}>
          {children}
        </AgentShell>
      )}
    </>
  );
}
