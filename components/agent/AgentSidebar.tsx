"use client";

import { useRouter } from "next/navigation";
import {
  Home,
  Plus,
  FileText,
  User,
  Settings,
  Shield,
} from "lucide-react";
import { WestUSALogo } from "@/components/ui/WestUSALogo";

interface AgentSidebarProps {
  activeView: string;
  onViewChange?: (view: string) => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

const menuItems = [
  {
    id: "home",
    label: "Dashboard",
    icon: Home,
    href: "/dnc/agent/dashboard",
  },
  {
    id: "add",
    label: "Add Entry",
    icon: Plus,
    href: "/dnc/agent/add-entry",
  },
  {
    id: "my-entries",
    label: "My Entries",
    icon: FileText,
    href: "/dnc/agent/my-entries",
  },
  {
    id: "verify",
    label: "Verify DNC",
    icon: Shield,
    href: "/dnc/agent/verify",
  },
  {
    id: "profile",
    label: "My Profile",
    icon: User,
    href: "/dnc/agent/profile",
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/dnc/agent/settings",
  },
];

export function AgentSidebar({ 
  activeView, 
  onViewChange, 
  isMobile = false, 
  onCloseMobile 
}: AgentSidebarProps) {
  const router = useRouter();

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
    <div className={`bg-[#192B42] ${isMobile ? 'w-72 h-full' : 'w-64 min-h-screen'} flex-shrink-0 flex flex-col`}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-[#1F56A3]/30">
        <div className="flex flex-col items-center gap-2">
          <WestUSALogo size="lg" variant="dark" />
          <div className="text-xs text-gray-400 font-medium">Agent Portal</div>
        </div>
      </div>

      {/* Main Menu Label */}
      <div className="px-5 pt-5 pb-2">
        <span className="text-xs font-medium text-[#7A7B7B] uppercase tracking-wider">Main Menu</span>
      </div>

      {/* Navigation Menu */}
      <nav className="px-3 space-y-1 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.href, item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-[#1F56A3] text-white"
                  : "text-[#7A7B7B] hover:bg-[#1F56A3]/20 hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-[#7A7B7B]"}`} />
              <span className="text-sm font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Settings Section */}
      <div className="px-5 py-4 border-t border-[#1F56A3]/30">
        <span className="text-xs font-medium text-[#7A7B7B] uppercase tracking-wider">Settings</span>
      </div>
    </div>
  );
}
