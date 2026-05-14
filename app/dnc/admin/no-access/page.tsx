"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import permissionService from "@/services/permissionService";
import { toast } from "react-toastify";

export default function AdminNoAccessPage() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);

      const token = localStorage.getItem("access_token");
      const userStr = localStorage.getItem("user");

      if (!token || !userStr) {
        router.replace("/dnc/login");
        return;
      }

      localStorage.removeItem("user_permissions");

      const res = await permissionService.getCurrentUserPermissions();
      localStorage.setItem("user_permissions", JSON.stringify(res.permissions));

      const user = JSON.parse(userStr);
      const role = user?.role_code || user?.role_name || "";

      // Org admin and sub-admin can always access dashboard
      if (role === "organization_admin" || role === "organization_subadmin") {
        router.replace("/dnc/admin/dashboard");
        return;
      }

      const canViewDashboard = res?.permissions?.dnc_dashboard?.view === true;

      if (!canViewDashboard) {
        toast.info(
          "Your permissions are still not assigned. Please contact your administrator."
        );
        return;
      }

      router.replace("/dnc/admin/dashboard");
    } catch (error: any) {
      console.error("Failed to refresh permissions:", error);
      toast.error(error?.message || "Failed to refresh permissions");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                <AlertTriangle className="h-16 w-16 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Access Restricted
            </h1>
            <p className="text-white/90 text-lg">
              You don't have permissions to access the admin portal.
            </p>
          </div>

          <div className="p-8">
            <div className="space-y-6">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-semibold text-orange-900 mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Why am I seeing this?
                </h3>
                <p className="text-sm text-orange-800">
                  Your account currently has no permissions assigned for the admin
                  portal. Your organization administrator needs to grant you
                  access to specific modules.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex-1 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:opacity-90"
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
                  />
                  {refreshing ? "Refreshing..." : "Refresh Permissions"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/dnc/login")}
                  className="flex-1"
                >
                  Back to Login
                </Button>
              </div>

              <div className="border-t pt-4 mt-4">
                <p className="text-sm text-gray-600 text-center">
                  Need help? Contact your administrator or{" "}
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = "mailto:support@idnc.onpointsoft.com";
                    }}
                    className="text-[#1F56A3] hover:underline font-medium"
                  >
                    <Mail className="h-3 w-3 inline mr-1" />
                    email support
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
