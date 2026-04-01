"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { Save, RotateCcw, ArrowLeft, Shield } from 'lucide-react';
import { DashboardLayout } from '@/components/dnc/DashboardLayout';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Button } from '@/components/ui/button';
import permissionService from '@/services/permissionService';
import { PermissionModule, RolePermissionsResponse } from '@/types/permissions';

export default function ManageRolePermissionsPage() {
  const params = useParams();
  const router = useRouter();
  const roleId = parseInt(params.roleId as string);

  const [modules, setModules] = useState<PermissionModule[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, Record<string, boolean>>>({});
  const [roleInfo, setRoleInfo] = useState<RolePermissionsResponse['role'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [roleId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [modulesRes, permissionsRes] = await Promise.all([
        permissionService.getPermissionModules(),
        permissionService.getRolePermissions(roleId),
      ]);

      setModules(modulesRes);
      setRolePermissions(permissionsRes.permissions);
      setRoleInfo(permissionsRes.role);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load role permissions');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (moduleCode: string, permCode: string) => {
    setRolePermissions(prev => ({
      ...prev,
      [moduleCode]: {
        ...prev[moduleCode],
        [permCode]: !prev[moduleCode]?.[permCode],
      },
    }));
  };

  const handleToggleModule = (moduleCode: string, enable: boolean) => {
    const module = modules.find(m => m.module_code === moduleCode);
    if (!module) return;

    const currentModulePerms = rolePermissions[moduleCode] || {};
    const modulePerms: Record<string, boolean> = { ...currentModulePerms };

    // Only toggle permissions that are already in the rolePermissions object (meaning they are not restricted)
    Object.keys(currentModulePerms).forEach(permCode => {
      modulePerms[permCode] = enable;
    });

    setRolePermissions(prev => ({
      ...prev,
      [moduleCode]: modulePerms,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await permissionService.updateRolePermissions(roleId, {
        permissions: rolePermissions,
      });
      toast.success('Role permissions updated successfully! New users with this role will receive these permissions.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update role permissions');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        title="Manage Role Permissions"
        subtitle="Loading..."
        sidebar={<AdminSidebar activeView="role-management" />}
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
      title="Manage Role Permissions"
      subtitle={`Configure default permissions for ${roleInfo?.role_name}`}
      sidebar={<AdminSidebar activeView="role-management" />}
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
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {roleInfo?.role_name} Permissions
                  </h2>
                  <p className="text-sm text-gray-600">
                    Configure default permissions for this role
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42]"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>

        {/* Info Alert */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-900">
            <strong>Note:</strong> These permissions will be applied to all new users created with the {roleInfo?.role_name} role.
            Existing users will keep their current permissions. You can customize individual user permissions from the Agent Management page.
          </p>
        </div>

        {/* Permission Modules */}
        <div className="space-y-6">
          {modules
            .filter(module => {
              // Only show modules that have at least one visible permission key in the backend response
              const modulePermissions = rolePermissions[module.module_code];
              return modulePermissions && Object.keys(modulePermissions).length > 0;
            })
            .map(module => {
              const modulePermissions = rolePermissions[module.module_code] || {};
              const visiblePermissions = module.permissions.filter(perm => perm.code in modulePermissions);
              const enabledCount = visiblePermissions.filter(perm => modulePermissions[perm.code] === true).length;
              const totalCount = visiblePermissions.length;

              return (
                <div
                  key={module.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Module Header */}
                  <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {module.module_name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {enabledCount} of {totalCount} permissions enabled
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleModule(module.module_code, true)}
                          className="px-4 py-2 text-sm font-medium text-[#1F56A3] hover:bg-[#1F56A3]/10 rounded-lg transition-colors"
                        >
                          Enable All
                        </button>
                        <button
                          onClick={() => handleToggleModule(module.module_code, false)}
                          className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          Disable All
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Permissions Grid */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {module.permissions
                        .filter(perm => perm.code in modulePermissions)
                        .map(perm => {
                          const isEnabled = modulePermissions[perm.code] === true;

                          return (
                            <label
                              key={perm.id}
                              className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${isEnabled
                                ? 'border-[#1F56A3] bg-[#1F56A3]/5'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                                }`}
                            >
                              <input
                                type="checkbox"
                                checked={isEnabled}
                                onChange={() => handleToggle(module.module_code, perm.code)}
                                className="mt-1 w-5 h-5 text-[#1F56A3] rounded focus:ring-[#1F56A3]"
                              />
                              <div className="flex-1">
                                <p className={`font-medium text-sm ${isEnabled ? 'text-[#1F56A3]' : 'text-gray-900'
                                  }`}>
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
                </div>
              );
            })}
        </div>
      </div>
    </DashboardLayout>
  );
}
