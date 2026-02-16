"use client";

import { useRouter } from "next/navigation";
import { LayoutDashboard, Users, Shield, Activity, FileCheck, Settings, Database, UserCog, Clock } from "lucide-react";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import { usePermissions } from "@/contexts/PermissionContext";

interface AdminSidebarProps {
  activeView: string;
}

export function AdminSidebar({ activeView }: AdminSidebarProps | any) {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  // Get user role from localStorage
  const getUserRole = () => {
    if (typeof window !== 'undefined' && localStorage.getItem('user')) {
      const user = JSON.parse(localStorage.getItem('user')!);
      return user.role_code || user.role_name || '';
    }
    return '';
  };

  const userRole = getUserRole();
  const isSubAdmin = userRole === 'organization_subadmin';
  const isOrgAdmin = userRole === 'organization_admin';

  // Define menu items - access controlled by permissions only
  const menuItems = [
    {
      id: "overview",
      label: "Dashboard",
      icon: LayoutDashboard,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20",
      href: "/dnc/admin/dashboard",
      permission: { module: 'dnc_dashboard', action: 'view' },

      // Dashboard is visible to all roles
      allowedRoles: ['all']
    },
    {
      id: "role-management",
      label: "Role Management",
      icon: UserCog,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#BA2C2C]/20 to-[#1F56A3]/20",
      href: "/dnc/admin/role-management",
      permission: { module: 'roles', action: 'manage' },
      // Role Management is available to Organization Admin and above (NOT Sub-Admin)
      allowedRoles: ['admin', 'organization_admin', 'Admin']
    },
    {
      id: "agents",
      label: "Agent Management",
      icon: Users,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20",
      href: "/dnc/admin/agents",
      // Check for any agent management permissions instead of a single 'manage' action
      permission: { module: 'dnc_agents', action: 'read' },
      // Agent Management is available to Organization Admin and above (NOT Sub-Admin)
      allowedRoles: ['all']
    },
    {
      id: "internal-dnc",
      label: "Internal IDNC",
      icon: Shield,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#BA2C2C]/20",
      href: "/dnc/admin/internal-dnc",
      permission: { module: 'dnc_internal_registry', action: 'view' },
      // Internal DNC is available to all admin roles (including Sub-Admin)
      allowedRoles: ['all']
    },
    {
      id: "deactivation-requests",
      label: "Deactivation Requests",
      icon: Clock,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20",
      href: "/dnc/admin/deactivation-requests",
      permission: { module: 'dnc_internal_registry', action: 'view' },
      allowedRoles: ['all']
    },
    {
      id: "fed-dnc",
      label: "Fed IDNC",
      icon: Database,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#FFC20E]/20",
      href: "/dnc/admin/fed-dnc",
      permission: { module: 'dnc_federal_registry', action: 'sync' },
      // Fed DNC is available to Organization Admin and above (NOT Sub-Admin)
      allowedRoles: ['all']
    },
    {
      id: "activity",
      label: "Activity Logs",
      icon: Activity,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#192B42]/20 to-[#1F56A3]/20",
      href: "/dnc/admin/activity",
      permission: { module: 'dnc_activity', action: 'view' },
      // Activity Logs are available to all admin roles (including Sub-Admin)
      allowedRoles: ['all']
    },

    {
      id: "compliance-terms",
      label: "Compliance",
      icon: FileCheck,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#FFC20E]/20",
      href: "/dnc/admin/compliance-terms",
      permission: { module: 'dnc_compliance', action: 'manage_terms' },
      // Compliance is available to Organization Admin and above (NOT Sub-Admin)
      allowedRoles: ['all']
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      gradient: "from-[#1F56A3] to-[#192B42]",
      iconBg: "bg-gradient-to-br from-[#7A7B7B]/20 to-[#444444]/20",
      href: "/dnc/admin/settings",
      // Settings are available to Organization Admin and above (NOT Sub-Admin)
      allowedRoles: ['admin', 'organization_admin', 'Admin']
    },
  ];

  // Filter menu items based on user permissions only (no role restrictions)
  const filteredMenuItems = menuItems.filter(item => {
    // Always show dashboard
    if (item.id === 'overview') return true;

    // Organization Admin has full access - bypass permission checks
    if (isOrgAdmin) return true;

    // Permission-based access control for all other roles (including Sub-Admin)
    if (item.permission) {
      // Regular permission check
      return hasPermission(item.permission.module, item.permission.action);
    }

    // If no permission defined, show by default
    return true;
  });

  return (
    <div className="w-64 sm:w-72 md:w-72 lg:w-72 xl:w-80 bg-gradient-to-b from-[#192B42] to-[#0F1929] h-full overflow-y-auto [scrollbar-width:none] flex flex-col shadow-2xl">
      {/* Logo Header */}
      <div className="p-4 sm:p-6 border-b border-white/10">
        <div className="flex flex-col items-center gap-3">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-white to-white rounded-2xl backdrop-blur-sm">
            <WestUSALogo size="lg" variant="light" />
          </div>
          <div className="text-xs text-white/80 font-semibold tracking-wider">ADMIN PORTAL</div>
        </div>
      </div>

      {/* Main Menu Label */}
      <div className="px-6 pt-6 pb-3">
        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Navigation</span>
      </div>

      {/* Navigation */}
      <nav className="px-3 space-y-2 flex-1">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => router.push(item.href)}
              className={`group relative w-full flex items-center gap-3 px-3 sm:px-4 py-3 sm:py-4 rounded-xl transition-all duration-300 overflow-hidden ${isActive
                ? "bg-gradient-to-r " + item.gradient + " text-white shadow-lg scale-[1.02]"
                : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
            >
              {/* Active state indicator */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
              )}

              {/* Icon container with flip animation */}
              <div className={`relative flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-500 ${isActive
                ? "bg-white/20 shadow-inner"
                : item.iconBg
                } group-hover:scale-105`}>
                <div className="absolute inset-0 flex items-center justify-center transition-all duration-500 group-hover:opacity-0 group-hover:rotate-y-180">
                  <Icon className={`w-5 h-5 transition-all duration-300 ${isActive ? "text-white" : "text-white/80"
                    }`} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 rotate-y-180 transition-all duration-500 group-hover:opacity-100 group-hover:rotate-y-0">
                  <Icon className={`w-5 h-5 text-white`} />
                </div>
              </div>

              <span className={`text-sm font-medium transition-all duration-300 ${isActive ? "text-white font-semibold" : "text-white/70 group-hover:text-white"
                }`}>
                {item.label}
              </span>

              {/* Hover effect */}
              {!isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-gradient-to-r from-[#1F56A3]/20 to-[#FFC20E]/20 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#1F56A3] to-[#FFC20E] rounded-lg flex items-center justify-center">
              <Settings className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">Quick Settings</p>
              <p className="text-xs text-white/60">Configure your admin panel</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

