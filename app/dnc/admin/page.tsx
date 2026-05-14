"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";
import permissionService from "@/services/permissionService";

export default function AdminIndexPage() {
  const router = useRouter();
  const { tenant } = useTenant();

  useEffect(() => {
    const redirect = async () => {
      const userStr = localStorage.getItem("user");
      const role = userStr ? (JSON.parse(userStr)?.role_code || JSON.parse(userStr)?.role_name || "") : "";

      // Org admin and sub-admin always go to admin dashboard
      if (role === "organization_admin" || role === "organization_subadmin") {
        router.replace("/dnc/admin/dashboard");
        return;
      }

      // For any other admin-role user, enforce dashboard permission
      try {
        const cached = localStorage.getItem("user_permissions");
        const cachedPermissions = cached ? JSON.parse(cached) : null;
        const canViewDashboard = cachedPermissions?.dnc_dashboard?.view === true;

        if (canViewDashboard) {
          router.replace("/dnc/admin/dashboard");
          return;
        }

        const res = await permissionService.getCurrentUserPermissions();
        localStorage.setItem("user_permissions", JSON.stringify(res.permissions));

        if (res?.permissions?.dnc_dashboard?.view === true) {
          router.replace("/dnc/admin/dashboard");
          return;
        }
      } catch (e) {
        // fall through to no-access
      }

      router.replace("/dnc/admin/no-access");
    };

    redirect();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
