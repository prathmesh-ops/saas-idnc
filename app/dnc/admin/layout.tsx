"use client";

import { ReactNode, useState, useLayoutEffect, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";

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
  "/dnc/admin/training-management": { title: "Training Management", activeView: "training-management" },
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
      const isAdmin = user.role_code === 'super_admin' || user.role_code === 'organization_admin' || user.role_code === 'organization_subadmin';

      if (!isAdmin) {
        router.replace("/dnc/agent/dashboard");
      } else if (needsPasswordReset()) {
        router.replace("/dnc/change-password");
      } else {
        setAuthReady(true);
      }
    }
  }, [router]);

  if (!authReady || !mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <AdminPageLoader />
      </div>
    );
  }

  const config = getRouteConfig(pathname);

  return (
    <DashboardLayout
      title={config.title}
      sidebar={<AdminSidebar activeView={config.activeView} />}
    >
      {children}
    </DashboardLayout>
  );
}
