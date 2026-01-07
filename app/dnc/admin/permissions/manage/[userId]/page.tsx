"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Save, RotateCcw, ArrowLeft, User, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { Button } from "@/components/ui/button";
import permissionService from "@/services/permissionService";
import dncAgentsService from "@/services/dncAgentsService";
import {
  PermissionModule,
  UserWithPermissions,
  Permission,
} from "@/types/permissions";
import { Agent } from "@/services/dncAgentsService";

export default function ManageUserPermissionsPage() {
  const params = useParams();
  const router = useRouter();
  const userId = parseInt(params.userId as string);

  const [modules, setModules] = useState<PermissionModule[]>([]);
  const [userPermissions, setUserPermissions] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [userInfo, setUserInfo] = useState<UserWithPermissions["user"] | null>(
    null
  );
  const [agentInfo, setAgentInfo] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [collapsedModules, setCollapsedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      setLoading(true);

      console.log("Loading data for userId:", userId);

      // Load permissions data first
      const [modulesRes, permissionsRes] = await Promise.all([
        permissionService.getPermissionModules(),
        permissionService.getUserPermissions(userId),
      ]);

      console.log("Permissions response:", permissionsRes);

      setModules(modulesRes);
      setUserPermissions(permissionsRes.permissions);
      setUserInfo(permissionsRes.user);

      // Try to load agent details separately
      try {
        // Use the user ID from permissions response to fetch agent details
        const actualUserId = permissionsRes.user.id;
        console.log("Fetching agent details for actualUserId:", actualUserId);
        console.log("Original userId from URL:", userId);

        const agentRes = await dncAgentsService.getAgentById(actualUserId);
        console.log("Agent response:", agentRes);

        if (agentRes) {
          setAgentInfo(agentRes);

          // Enhance user info with agent details
          //@ts-ignore
          setUserInfo(agentRes.data);
        }
      } catch (agentError) {
        console.log(
          "Agent API failed (user might not be an agent):",
          agentError
        );
        // Don't show error toast for agent API failure - user might be sub-admin

        // Still show basic user info from permissions response
        console.log("Using basic user info from permissions response");
      }
    } catch (error: any) {
      console.error("Load error:", error);
      toast.error(error.message || "Failed to load permissions");
    } finally {
      setLoading(false);
    }
  };

  const toggleModuleCollapse = (moduleCode: string) => {
    setCollapsedModules((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(moduleCode)) {
        newSet.delete(moduleCode);
      } else {
        newSet.add(moduleCode);
      }
      return newSet;
    });
  };

  const handleToggle = (moduleCode: string, permCode: string) => {
    setUserPermissions((prev) => ({
      ...prev,
      [moduleCode]: {
        ...prev[moduleCode],
        [permCode]: !prev[moduleCode]?.[permCode],
      },
    }));
  };

  const handleToggleModule = (moduleCode: string, enable: boolean) => {
    const module = modules.find((m) => m.module_code === moduleCode);
    if (!module) return;

    const modulePerms: Record<string, boolean> = {};
    module.permissions.forEach((perm) => {
      modulePerms[perm.code] = enable;
    });

    setUserPermissions((prev) => ({
      ...prev,
      [moduleCode]: modulePerms,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await permissionService.updateUserPermissions(userId, {
        permissions: userPermissions,
      });
      toast.success("Permissions updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to update permissions");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setShowResetModal(true);
  };

  const confirmReset = async () => {
    setShowResetModal(false);

    try {
      setSaving(true);
      await permissionService.resetUserPermissions(userId);
      toast.success("Permissions reset to role defaults!");
      loadData(); // Reload to show updated permissions
    } catch (error: any) {
      toast.error(error.message || "Failed to reset permissions");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        title="Manage Permissions"
        subtitle="Loading..."
        sidebar={<AdminSidebar activeView="agents" />}
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1F56A3] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading permissions...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  return (
    <DashboardLayout
      title="Manage User Permissions"
      subtitle={`Configure permissions for ${userInfo?.first_name} ${userInfo?.last_name}`}
      sidebar={<AdminSidebar activeView="agents" />}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {userInfo?.first_name} {userInfo?.last_name}
                  </h2>
                  <div className="space-y-1">
                    <p className="text-sm text-gray-600">{userInfo?.email}</p>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="px-2 py-1 bg-[#1F56A3]/10 text-[#1F56A3] rounded-full font-medium">
                        {userInfo?.role_name}
                      </span>
                      {agentInfo ? (
                        <>
                          <span
                            className={`px-2 py-1 rounded-full font-medium ${
                              agentInfo.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {agentInfo.is_active ? "Active" : "Inactive"}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full font-medium ${
                              (agentInfo as any).compliance_completed
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {(agentInfo as any).compliance_completed
                              ? "Compliant"
                              : "Pending"}
                          </span>
                          {agentInfo.phone && (
                            <span className="text-gray-500">
                              📞 {agentInfo.phone}
                            </span>
                          )}
                        </>
                      ) : (
                        // Show basic status from user info if agent info not available
                        <>
                          <span
                            className={`px-2 py-1 rounded-full font-medium ${
                              (userInfo as any).is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {(userInfo as any).is_active
                              ? "Active"
                              : "Inactive"}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full font-medium ${
                              (userInfo as any).compliance_completed
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {(userInfo as any).compliance_completed
                              ? "Compliant"
                              : "Pending"}
                          </span>
                          {(userInfo as any).phone && (
                            <span className="text-gray-500">
                              📞 {(userInfo as any).phone}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleReset}
                disabled={saving}
                variant="outline"
                className="flex items-center gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset to Defaults
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42]"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>

        {/* Permission Modules */}
        <div className="space-y-6">
          {/* Simple check if modules exist */}
          {modules.length === 0 ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-red-900">
                No modules loaded
              </h3>
              <p className="text-sm text-red-700 mt-1">
                Permission modules failed to load. Check console for errors.
              </p>
            </div>
          ) : (
            modules.map((module: PermissionModule) => {
              const modulePermissions =
                userPermissions[module.module_code] || {};
              const enabledCount =
                Object.values(modulePermissions).filter(Boolean).length;
              const totalCount = module.permissions.length;
              const allEnabled = enabledCount === totalCount;
              const someEnabled = enabledCount > 0 && enabledCount < totalCount;

              // Debug logging for first module
              if (
                process.env.NODE_ENV === "development" &&
                module.module_code === "dnc_entries"
              ) {
                console.log("Module:", module.module_code);
                console.log("Module permissions:", modulePermissions);
                console.log(
                  "Enabled count:",
                  enabledCount,
                  "Total:",
                  totalCount
                );
              }

              const isCollapsed = collapsedModules.has(module.module_code);

              return (
                <div
                  key={module.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Module Header */}
                  <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <button
                          onClick={() => toggleModuleCollapse(module.module_code)}
                          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                          title={isCollapsed ? "Expand module" : "Collapse module"}
                        >
                          {isCollapsed ? (
                            <ChevronDown className="h-5 w-5 text-gray-600" />
                          ) : (
                            <ChevronUp className="h-5 w-5 text-gray-600" />
                          )}
                        </button>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {module.module_name}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {enabledCount} of {totalCount} permissions enabled
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleToggleModule(module.module_code, true)
                          }
                          className="px-4 py-2 text-sm font-medium text-[#1F56A3] hover:bg-[#1F56A3]/10 rounded-lg transition-colors"
                        >
                          Enable All
                        </button>
                        <button
                          onClick={() =>
                            handleToggleModule(module.module_code, false)
                          }
                          className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          Disable All
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Permissions Grid */}
                  {!isCollapsed && (
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {module.permissions.map((perm: Permission) => {
                        const isEnabled = modulePermissions[perm.code] === true;

                        // Safety check - ensure perm has required properties
                        if (!perm.code || !perm.name) {
                          console.warn("Invalid permission structure:", perm);
                          return null;
                        }

                        // Debug logging
                        if (module.module_code === "dnc_entries") {
                          console.log("Permission check:", {
                            permCode: perm.code,
                            permValue: perm,
                            modulePermissions,
                            isEnabled,
                          });
                        }

                        return (
                          <label
                            key={perm.id}
                            className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              isEnabled
                                ? "border-[#1F56A3] bg-[#1F56A3]/5"
                                : "border-gray-200 hover:border-gray-300 bg-white"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isEnabled}
                              onChange={() =>
                                handleToggle(module.module_code, perm.code)
                              }
                              className="mt-1 w-5 h-5 text-[#1F56A3] rounded focus:ring-[#1F56A3]"
                            />
                            <div className="flex-1">
                              <p
                                className={`font-medium text-sm ${
                                  isEnabled ? "text-[#1F56A3]" : "text-gray-900"
                                }`}
                              >
                                {perm.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {perm.code}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Reset Permissions
                </h3>
                <p className="text-sm text-gray-600">
                  Are you sure you want to reset this user's permissions to
                  their role defaults?
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> This action cannot be undone. All
                custom permissions will be lost and the user will receive the
                default permissions for their role ({userInfo?.role_name}).
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowResetModal(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmReset}
                disabled={saving}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {saving ? "Resetting..." : "Reset Permissions"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
