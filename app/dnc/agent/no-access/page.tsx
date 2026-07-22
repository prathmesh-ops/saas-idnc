"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Mail, Settings, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentHeader } from "@/components/agent/AgentHeader";
import permissionService from "@/services/permissionService";
import { getDefaultRouteForUser } from "@/utils/agentRoutePermissions";
import { toast } from "react-toastify";

export default function NoAccessPage() {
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

      const hasAnyPermission = Object.values(res.permissions || {}).some(
        (modulePerms: any) => Object.values(modulePerms || {}).some((v) => v === true)
      );

      if (!hasAnyPermission) {
        toast.info("Your permissions are still not assigned. Please contact your administrator.");
        return;
      }

      const nextRoute = getDefaultRouteForUser(res.permissions, role);
      router.replace(nextRoute);
    } catch (error: any) {
      console.error("Failed to refresh permissions:", error);
      toast.error(error?.message || "Failed to refresh permissions");
    } finally {
      setRefreshing(false);
    }
  };

  // Get user info from localStorage
  const userInfo = typeof window !== 'undefined' 
    ? JSON.parse(localStorage.getItem('user') || '{}')
    : {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <AgentHeader 
        title="Access Restricted"
        userName={userInfo.name || `${userInfo.first_name || ''} ${userInfo.last_name || ''}`.trim() || 'Agent'}
      />
      
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
        <div className="max-w-2xl w-full">
          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Header with Icon */}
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
                You don't have permissions to access any features
              </p>
            </div>

            {/* Content */}
            <div className="p-8">
              <div className="space-y-6">
                {/* Explanation */}
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <h3 className="font-semibold text-orange-900 mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Why am I seeing this?
                  </h3>
                  <p className="text-sm text-orange-800">
                    Your account currently has no permissions assigned. This means you cannot access
                    the Dashboard, Add Entries, Verify DNC, or view your entries. Your administrator
                    needs to grant you the appropriate permissions to use the system.
                  </p>
                </div>

                {/* What to do */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">What should I do?</h3>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-[#1F56A3] text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        1
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Contact Your Administrator</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Reach out to your system administrator or supervisor to request access permissions.
                          They can grant you access to specific features based on your role.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-[#1F56A3] text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        2
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Wait for Permission Assignment</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Once your administrator grants you permissions, you'll need to refresh this page
                          or log out and log back in to access the features.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-[#1F56A3] text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        3
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Check Your Profile</p>
                        <p className="text-sm text-gray-600 mt-1">
                          You can still access your Settings to update your profile information and preferences.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Common Permissions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    Common Permissions for Agents
                  </h3>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>• <strong>View Dashboard</strong> - Access your personal statistics</p>
                    <p>• <strong>Add Entry</strong> - Create new DNC entries</p>
                    <p>• <strong>View Own Entries</strong> - See entries you've created</p>
                    <p>• <strong>Verify DNC</strong> - Check phone numbers against the registry</p>
                    <p>• <strong>View Profile</strong> - Access and edit your profile</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="flex-1 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:opacity-90"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                    {refreshing ? "Refreshing..." : "Refresh Permissions"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/dnc/agent/settings")}
                    className="flex-1"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Go to Settings
                  </Button>
                </div>

                {/* Support */}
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

          {/* Additional Info */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Your account is active, but permissions need to be configured.
            </p>
            <p className="mt-1">
              This usually takes a few minutes after your administrator makes changes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
