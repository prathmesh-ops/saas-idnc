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
    <div className={`bg-white border-r border-gray-200 ${isMobile ? 'w-72 h-full' : 'w-64 min-h-screen'} flex-shrink-0`}>
      {/* Sidebar Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600 rounded-lg">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Agent Portal</h2>
            <p className="text-xs text-gray-500">DNC Management</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.href, item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                isActive
                  ? "bg-blue-50 text-blue-700 border border-blue-100"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-gray-400"}`} />
              <span className={`text-sm font-medium ${isActive ? "text-blue-700" : "text-gray-700"}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
