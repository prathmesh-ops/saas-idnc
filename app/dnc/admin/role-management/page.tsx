"use client";

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { UserPlus, Shield, Settings, Trash2, Edit, Plus } from 'lucide-react';
import { DashboardLayout } from '@/components/dnc/DashboardLayout';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Button } from '@/components/ui/button';
import permissionService from '@/services/permissionService';
import { Role, PermissionModule } from '@/types/permissions';
import Link from 'next/link';

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [modules, setModules] = useState<PermissionModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rolesRes, modulesRes] = await Promise.all([
        permissionService.getAllRoles(),
        permissionService.getPermissionModules(),
      ]);
      
      setRoles(rolesRes);
      setModules(modulesRes);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load role data');
    } finally {
      setLoading(false);
    }
  };

  const handleManagePermissions = (role: Role) => {
    window.location.href = `/dnc/admin/role-management/permissions/${role.id}`;
  };

  if (loading) {
    return (
      <DashboardLayout
        title="Role Management"
        subtitle="Loading..."
        sidebar={<AdminSidebar activeView="role-management" />}
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1F56A3] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading roles...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Role Management"
      subtitle="Manage sub-admins and role permissions"
      sidebar={<AdminSidebar activeView="role-management" />}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Role Management</h2>
              <p className="text-gray-600 mt-1">Create sub-admins and configure role permissions</p>
            </div>
            
            <Link href="/dnc/admin/role-management/add-subadmin">
              <Button className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42]">
                <UserPlus className="h-4 w-4" />
                Add Sub-Admin
              </Button>
            </Link>
          </div>
        </div>

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.map((role) => (
            <div 
              key={role.id} 
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Role Header */}
              <div className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] p-6 text-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Shield className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">{role.role_name}</h3>
                      <p className="text-sm text-white/80 mt-1">{role.description}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Role Info */}
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Role Code</p>
                    <p className="text-gray-900 font-mono text-sm mt-1">{role.role_code}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-600">Permission Management</p>
                    <p className="text-gray-900 text-sm mt-1">
                      {role.can_manage_permissions ? (
                        <span className="inline-flex items-center gap-1 text-green-600">
                          <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                          Configurable
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-gray-600">
                          <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                          Fixed
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Actions */}
                  {role.can_manage_permissions && (
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleManagePermissions(role)}
                          variant="outline"
                          className="flex-1 flex items-center justify-center gap-2"
                        >
                          <Settings className="h-4 w-4" />
                          Manage Permissions
                        </Button>
                        
                        <Link 
                          href={`/dnc/admin/role-management/users/${role.id}`}
                          className="flex-1"
                        >
                          <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                            <UserPlus className="h-4 w-4" />
                            View Users
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">About Role Management</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Organization Sub-Admin:</strong> Can be customized with specific permissions for your organization</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Agent:</strong> Limited access role with customizable permissions per agent</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Permission Inheritance:</strong> New users inherit default role permissions, but can be customized individually</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Manage Permissions:</strong> Configure default permissions for each role that new users will receive</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
