"use client";

import { useRouter } from "next/navigation";
import {
  Home,
  Plus,
  FileText,
  User,
  Settings,
  Shield,
  Database,
} from "lucide-react";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import { usePermissions } from "@/contexts/PermissionContext";

interface AgentSidebarProps {
  activeView: string;
  onViewChange?: (view: string) => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20",
    href: "/dnc/agent/dashboard",
    requiredPermission: { module: "dnc_dashboard", permission: "view" },
  },
  {
    id: "verify",
    label: "Verify IDNC",
    icon: Shield,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#192B42]/20 to-[#1F56A3]/20",
    href: "/dnc/agent/verify",
    requiredPermission: { module: "dnc_verification", permission: "verify" },
  },
  {
    id: "add",
    label: "Add Entry",
    icon: Plus,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20",
    href: "/dnc/agent/add-entry",
    requiredPermission: { module: "dnc_entries", permission: "create" },
  },
  {
    id: "my-entries",
    label: "My Entries",
    icon: FileText,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#BA2C2C]/20",
    href: "/dnc/agent/my-entries",
    requiredPermission: { module: "dnc_entries", permission: "view_own_only" },
  },
  {
    id: "deactivation-requests",
    label: "Deactivation Requests",
    icon: FileText,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20",
    href: "/dnc/agent/deactivation-requests",
    // requiredPermission: { module: "dnc_deactivation_requests", permission: "view_own" },
  },
  {
    id: "profile",
    label: "My Profile",
    icon: User,
    gradient: "from-[#1F56A3] to-[#192B42]",
    iconBg: "bg-gradient-to-br from-[#1F56A3]/20 to-[#FFC20E]/20",
    href: "/dnc/agent/profile",
    requiredPermission: { module: "dnc_agents", permission: "view_own_profile" },
  },

];

export function AgentSidebar({
  activeView,
  onViewChange,
  isMobile = false,
  onCloseMobile
}: AgentSidebarProps) {
  const router = useRouter();
  const { hasPermission } = usePermissions();

  // Filter menu items based on permissions
  const accessibleMenuItems = menuItems.filter((item) => {
    if (!item.requiredPermission) return true; // Always accessible
    return hasPermission(
      item.requiredPermission.module,
      item.requiredPermission.permission
    );
  });

  const handleNavigation = (href: string, viewId: string) => {
    router.push(href);
    if (onViewChange) {
      onViewChange(viewId);
    }
    if (isMobile && onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <div className={`bg-gradient-to-b from-[#192B42] to-[#0F1929] ${isMobile ? 'w-64 sm:w-72 h-full' : 'w-64 md:w-72 lg:w-72 xl:w-80 h-full overflow-y-auto [scrollbar-width:none]'} flex-shrink-0 flex flex-col shadow-2xl`}>
      {/* Sidebar Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex flex-col items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-white to-white rounded-2xl backdrop-blur-sm">
            <WestUSALogo size="lg" variant="dark" />
          </div>
          <div className="text-xs text-white/80 font-semibold tracking-wider">AGENT PORTAL</div>
        </div>
      </div>

      {/* Main Menu Label */}
      <div className="px-6 pt-6 pb-3">
        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Navigation</span>
      </div>

      {/* Navigation Menu */}
      <nav className="px-3 space-y-2 flex-1">
        {accessibleMenuItems.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-white/60 text-sm">No menu items available. Please contact your administrator to grant permissions.</p>
          </div>
        ) : (
          accessibleMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.href, item.id)}
                className={`group relative w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 overflow-hidden ${isActive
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
                    <Icon className="w-5 h-5 text-white" />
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
          })
        )}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-gradient-to-r from-[#1F56A3]/20 to-[#FFC20E]/20 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#1F56A3] to-[#FFC20E] rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">Agent Profile</p>
              <p className="text-xs text-white/60">Manage your account</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
