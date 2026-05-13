"use client";

import { NotificationHandler } from "@/components/NotificationHandler";
import { ReactNode, useState, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AgentLayout as AgentShell } from "@/components/agent/AgentLayout";

const routeConfig: Record<string, { title: string; activeView: string }> = {
  "/dnc/agent/dashboard": { title: "Dashboard", activeView: "dashboard" },
  "/dnc/agent/verify": { title: "Verify Numbers", activeView: "verify" },
  "/dnc/agent/my-entries": { title: "My Entries", activeView: "my-entries" },
  "/dnc/agent/add-entry": { title: "Add Entry", activeView: "add" },
  "/dnc/agent/deactivation-requests": { title: "My Deactivation Requests", activeView: "deactivation-requests" },
  "/dnc/agent/profile": { title: "My Profile", activeView: "profile" },
  "/dnc/agent/settings": { title: "Settings", activeView: "settings" },
};

function getRouteConfig(pathname: string) {
  if (routeConfig[pathname]) return routeConfig[pathname];
  return { title: "Agent Portal", activeView: "dashboard" };
}

export default function AgentLayoutWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);

  useLayoutEffect(() => {
    const token = localStorage.getItem("access_token");
    const userStr = localStorage.getItem("user");

    if (!token || !userStr) {
      router.replace("/dnc/login");
      return;
    }

    try {
      const user = JSON.parse(userStr);
      const role = user?.role_code || user?.role_name || "";
      if (role !== "agent") {
        router.replace("/dnc/admin/dashboard");
        return;
      }
      setAuthReady(true);
    } catch {
      router.replace("/dnc/login");
    }
  }, [router]);

  // Block ALL children from rendering until auth confirmed
  if (!authReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#1F56A3] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Pages that should NOT use the agent shell
  if (pathname.includes("/no-access") || pathname.includes("/terms-acceptance")) {
    return (
      <NotificationHandler>
        {children}
      </NotificationHandler>
    );
  }

  const { title, activeView } = getRouteConfig(pathname);

  return (
    <NotificationHandler>
      <AgentShell title={title} activeView={activeView}>
        {children}
      </AgentShell>
    </NotificationHandler>
  );
}
