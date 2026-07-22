"use client";

import { useState } from "react";
import { Shield, Check, X, Crown, UserCog, Plus, Mail, User as UserIcon, Trash2, Edit, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface Admin {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "sub_super_admin";
  createdAt: string;
}

const allPermissions: Permission[] = [
  { id: "manage_all_orgs", label: "Manage All Organizations", description: "Create, edit, delete any organization" },
  { id: "manage_all_users", label: "Manage All Users", description: "Create, edit, delete any user across all orgs" },
  { id: "manage_roles", label: "Manage Roles & Permissions", description: "Create and modify role permissions" },
  { id: "view_analytics", label: "View System Analytics", description: "Access to system-wide analytics and reports" },
  { id: "view_audit_logs", label: "View Audit Logs", description: "Access to complete audit trail" },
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

const mockAdmins: Admin[] = [
  { id: "1", name: "John Doe", email: "john@superadmin.com", role: "super_admin", createdAt: "2024-01-15" },
  { id: "2", name: "Jane Smith", email: "jane@superadmin.com", role: "super_admin", createdAt: "2024-02-20" },
  { id: "3", name: "Mike Johnson", email: "mike@superadmin.com", role: "super_admin", createdAt: "2024-03-10" },
  { id: "4", name: "Sarah Wilson", email: "sarah@admin.com", role: "sub_super_admin", createdAt: "2024-04-05" },
  { id: "5", name: "Tom Brown", email: "tom@admin.com", role: "sub_super_admin", createdAt: "2024-05-12" },
  { id: "6", name: "Emily Davis", email: "emily@admin.com", role: "sub_super_admin", createdAt: "2024-06-18" },
  { id: "7", name: "David Lee", email: "david@admin.com", role: "sub_super_admin", createdAt: "2024-07-22" },
  { id: "8", name: "Lisa Anderson", email: "lisa@admin.com", role: "sub_super_admin", createdAt: "2024-08-30" },
];

export default function RolesPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [admins, setAdmins] = useState<Admin[]>(mockAdmins);
  const [addSubAdminOpen, setAddSubAdminOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "" });
  const [deleteDialog, setDeleteDialog] = useState<Admin | null>(null);
  const [newRolePermissions, setNewRolePermissions] = useState<Permission[]>(
    allPermissions.map((p) => ({ ...p, enabled: false }))
  );

  const superAdmins = admins.filter((a) => a.role === "super_admin");
  const subSuperAdmins = admins.filter((a) => a.role === "sub_super_admin");

  const handleAddSubAdmin = () => {
    if (!newAdmin.name || !newAdmin.email) return;

    const admin: Admin = {
      id: Date.now().toString(),
      name: newAdmin.name,
      email: newAdmin.email,
      role: "sub_super_admin",
      createdAt: new Date().toISOString().split("T")[0],
    };

    setAdmins([...admins, admin]);
    setNewAdmin({ name: "", email: "" });
    setAddSubAdminOpen(false);
  };

  const handleDeleteAdmin = () => {
    if (deleteDialog) {
      setAdmins(admins.filter((a) => a.id !== deleteDialog.id));
      setDeleteDialog(null);
    }
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
            Roles & Permissions
          </h1>
          <p className="text-muted-foreground text-lg">Manage system roles and access control</p>
        </div>
        <Button onClick={() => setAddSubAdminOpen(true)} size="lg" className="gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all">
          <Plus className="h-4 w-4" />
          Add Sub Super Admin
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-purple-500/50 dark:hover:border-purple-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Total Roles
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 group-hover:from-purple-500/20 group-hover:to-purple-600/10 dark:group-hover:from-purple-500/30 dark:group-hover:to-purple-600/20 transition-all">
              <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-foreground tracking-tight">{roles.length}</div>
            <p className="text-xs text-muted-foreground">System roles</p>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-purple-500/50 dark:hover:border-purple-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Super Admins
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 group-hover:from-purple-500/20 group-hover:to-purple-600/10 dark:group-hover:from-purple-500/30 dark:group-hover:to-purple-600/20 transition-all">
              <Crown className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 tracking-tight">{superAdmins.length}</div>
            <p className="text-xs text-muted-foreground">Full access</p>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-blue-500/50 dark:hover:border-blue-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Sub Super Admins
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 group-hover:from-blue-500/20 group-hover:to-blue-600/10 dark:group-hover:from-blue-500/30 dark:group-hover:to-blue-600/20 transition-all">
              <UserCog className="h-6 w-6 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 tracking-tight">{subSuperAdmins.length}</div>
            <p className="text-xs text-muted-foreground">Limited access</p>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-emerald-500/50 dark:hover:border-emerald-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Permissions
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10 group-hover:from-emerald-500/20 group-hover:to-emerald-600/10 dark:group-hover:from-emerald-500/30 dark:group-hover:to-emerald-600/20 transition-all">
              <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-foreground tracking-tight">{allPermissions.length}</div>
            <p className="text-xs text-muted-foreground">Available</p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Super Admins List */}
        <Card className="border-2 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 dark:from-purple-500/10 dark:to-indigo-500/10">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 dark:from-purple-500/30 dark:to-indigo-500/30">
                <Crown className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <CardTitle className="text-xl">Super Admins</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{superAdmins.length} administrators with full access</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {superAdmins.map((admin) => (
                <div key={admin.id} className="p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <Crown className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{admin.name}</p>
                        <p className="text-sm text-muted-foreground">{admin.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Added: {new Date(admin.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      System Admin
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sub Super Admins List */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:bg-gradient-to-r dark:from-blue-900 dark:to-cyan-900 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <UserCog className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle>Sub Super Admins</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{subSuperAdmins.length} administrators</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {subSuperAdmins.map((admin) => (
                <div key={admin.id} className="p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserCog className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{admin.name}</p>
                        <p className="text-sm text-muted-foreground">{admin.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Added: {new Date(admin.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDeleteDialog(admin)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove admin"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
              {subSuperAdmins.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  <UserCog className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No sub super admins yet</p>
                </div>
              )}
            </div>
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
                      <p className="text-sm text-muted-foreground mt-1">
                        {role.id === "super_admin" ? superAdmins.length : subSuperAdmins.length} users
                      </p>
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

      {/* Add Sub Super Admin Sidebar */}
      {addSubAdminOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setAddSubAdminOpen(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-background z-50 shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 shadow-lg z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Add Sub Super Admin</h2>
                  <p className="text-sm text-blue-100 mt-1">Create a new sub super admin account</p>
                </div>
                <button onClick={() => setAddSubAdminOpen(false)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Sub Super Admin Permissions</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Manage all organizations</li>
                  <li>• Manage all users</li>
                  <li>• View system analytics</li>
                  <li>• View audit logs</li>
                </ul>
              </div>
          <div>
            <label className="mb-4 block text-sm font-medium text-foreground">
              Organization Permissions
            </label>
            <div className="space-y-3">
              {newRolePermissions.map((permission) => (
                <label
                  key={permission.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent cursor-pointer"
                >
                  <input
                    type="checkbox"
                    // checked={permission.enabled}
                    // onChange={() => togglePermission(permission.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">{permission.label}</span>
</label>
              ))}
            </div>
          </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-muted-foreground" />
                    <span>Full Name *</span>
                  </div>
                </label>
                <Input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>Email Address *</span>
                  </div>
                </label>
                <Input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  placeholder="admin@example.com"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={handleAddSubAdmin} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Sub Super Admin
                </Button>
                <Button onClick={() => setAddSubAdminOpen(false)} variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold">Remove Sub Super Admin</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to remove <strong>{deleteDialog.name}</strong>? 
              This will revoke their administrative access to the system.
            </p>
            <div className="flex gap-3">
              <Button onClick={handleDeleteAdmin} variant="destructive" className="flex-1">
                Remove Admin
              </Button>
              <Button onClick={() => setDeleteDialog(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
