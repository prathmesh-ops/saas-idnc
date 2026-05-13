"use client";

import { ReactNode, useState, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";

const routeConfig: Record<string, { title: string; activeView: string }> = {
  "/dnc/admin/dashboard": { title: "Internal DNC Management System", activeView: "overview" },
  "/dnc/admin/agents": { title: "Agent Management", activeView: "agents" },
  "/dnc/admin/internal-dnc": { title: "Internal DNC Registry", activeView: "internal-dnc" },
  "/dnc/admin/activity": { title: "Activity Logs", activeView: "activity" },
  "/dnc/admin/fed-dnc": { title: "Federal DNC Management", activeView: "fed-dnc" },
  "/dnc/admin/deactivation-requests": { title: "Deactivation Requests", activeView: "deactivation-requests" },
  "/dnc/admin/role-management": { title: "Role Management", activeView: "role-management" },
  "/dnc/admin/role-management/add-subadmin": { title: "Add Sub-Admin", activeView: "role-management" },
  "/dnc/admin/compliance-terms": { title: "Compliance Management", activeView: "compliance-terms" },
  "/dnc/admin/compliance-terms/editor": { title: "Create Compliance Term", activeView: "compliance-terms" },
  "/dnc/admin/settings": { title: "Configuration", activeView: "settings" },
  "/dnc/admin/profile": { title: "Admin Profile", activeView: "profile" },
};

function getRouteConfig(pathname: string) {
  if (routeConfig[pathname]) return routeConfig[pathname];
  if (pathname.startsWith("/dnc/admin/agents/")) return { title: "Agent Details", activeView: "agents" };
  if (pathname.startsWith("/dnc/admin/role-management/permissions/")) return { title: "Manage Role Permissions", activeView: "role-management" };
  if (pathname.startsWith("/dnc/admin/compliance-terms/editor/")) return { title: "Edit Compliance Term", activeView: "compliance-terms" };
  if (pathname.startsWith("/dnc/admin/compliance-terms/")) return { title: "Compliance Details", activeView: "compliance-terms" };
  if (pathname.startsWith("/dnc/admin/permissions/manage/")) return { title: "Manage User Permissions", activeView: "agents" };
  if (pathname.startsWith("/dnc/admin/sub-admin-permissions/manage/")) return { title: "Manage Sub-Admin Permissions", activeView: "role-management" };
  return { title: "Admin Dashboard", activeView: "overview" };
}

export default function AdminLayout({ children }: { children: ReactNode }) {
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
      if (role === "agent") {
        router.replace("/dnc/agent/dashboard");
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

  // Pages that should NOT use the dashboard shell
  if (pathname.includes("/no-access")) {
    return <>{children}</>;
  }

  const { title, activeView } = getRouteConfig(pathname);

  return (
    <DashboardLayout
      title={title}
      sidebar={<AdminSidebar activeView={activeView} />}
    >
      {children}
    </DashboardLayout>
  );
}
