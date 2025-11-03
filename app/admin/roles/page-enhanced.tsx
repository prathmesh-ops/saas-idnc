"use client";

import { useState } from "react";
import { Shield, Check, X, Crown, UserCog } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Permission {
  id: string;
  label: string;
  description: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: string[];
  icon: typeof Crown;
  color: string;
  bgColor: string;
}

const allPermissions: Permission[] = [
  { id: "manage_all_orgs", label: "Manage All Organizations", description: "Create, edit, delete any organization" },
  { id: "manage_all_users", label: "Manage All Users", description: "Create, edit, delete any user across all orgs" },
  { id: "manage_roles", label: "Manage Roles & Permissions", description: "Create and modify role permissions" },
  { id: "view_analytics", label: "View System Analytics", description: "Access to system-wide analytics and reports" },
  { id: "manage_billing", label: "Manage Billing", description: "Handle billing and subscription management" },
  { id: "system_settings", label: "System Settings", description: "Configure system-wide settings" },
  { id: "view_audit_logs", label: "View Audit Logs", description: "Access to complete audit trail" },
  { id: "manage_integrations", label: "Manage Integrations", description: "Configure third-party integrations" },
];

const roles: Role[] = [
  {
    id: "super_admin",
    name: "Super Admin",
    description: "Full system access with all permissions. Can manage everything across all organizations.",
    userCount: 3,
    permissions: allPermissions.map((p) => p.id),
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: "sub_super_admin",
    name: "Sub Super Admin",
    description: "Limited administrative access. Can manage organizations and users but cannot modify roles or system settings.",
    userCount: 8,
    permissions: ["manage_all_orgs", "manage_all_users", "view_analytics", "view_audit_logs"],
    icon: UserCog,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
];

export default function RolesPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Role Management</h1>
          <p className="text-muted-foreground">Manage system roles and permissions</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Roles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{roles.length}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {roles.reduce((sum, role) => sum + role.userCount, 0)}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Permissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{allPermissions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Roles Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <Card
              key={role.id}
              className={cn(
                "hover:shadow-xl transition-all duration-300 cursor-pointer border-2",
                selectedRole?.id === role.id ? "border-primary shadow-lg" : "border-transparent"
              )}
              onClick={() => setSelectedRole(selectedRole?.id === role.id ? null : role)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("p-3 rounded-xl", role.bgColor)}>
                      <Icon className={cn("w-6 h-6", role.color)} />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{role.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{role.userCount} users</p>
                    </div>
                  </div>
                  <div className={cn("px-3 py-1 rounded-full text-xs font-medium", role.bgColor, role.color)}>
                    System Role
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{role.description}</p>

                {/* Permissions */}
                <div>
                  <h4 className="text-sm font-semibold mb-3">Permissions ({role.permissions.length})</h4>
                  <div className="space-y-2">
                    {allPermissions.map((permission) => {
                      const hasPermission = role.permissions.includes(permission.id);
                      return (
                        <div
                          key={permission.id}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-lg transition-colors",
                            hasPermission ? "bg-green-50" : "bg-gray-50"
                          )}
                        >
                          <div className={cn(
                            "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5",
                            hasPermission ? "bg-green-500" : "bg-gray-300"
                          )}>
                            {hasPermission ? (
                              <Check className="w-3 h-3 text-white" />
                            ) : (
                              <X className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn(
                              "text-sm font-medium",
                              hasPermission ? "text-green-900" : "text-gray-500"
                            )}>
                              {permission.label}
                            </p>
                            <p className={cn(
                              "text-xs mt-0.5",
                              hasPermission ? "text-green-700" : "text-gray-400"
                            )}>
                              {permission.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Permission Legend */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Shield className="w-5 h-5" />
            Role Hierarchy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <Crown className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <p className="font-semibold text-purple-900">Super Admin</p>
              <p className="text-sm text-purple-700">
                Highest level access with complete control over the entire system. Can manage all organizations, users, roles, and system settings.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <UserCog className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900">Sub Super Admin</p>
              <p className="text-sm text-blue-700">
                Administrative access for day-to-day operations. Can manage organizations and users but cannot modify system roles or critical settings.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Box */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="font-semibold text-yellow-900">System Roles</p>
              <p className="text-sm text-yellow-700">
                These are system-defined roles and cannot be modified or deleted. They ensure proper access control and security across the platform.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
