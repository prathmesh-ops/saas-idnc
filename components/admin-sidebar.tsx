"use client";

import { useRouter } from "next/navigation";
import { LayoutDashboard, Users, Shield, Activity, FileCheck, Settings } from "lucide-react";

interface AdminSidebarProps {
  activeView: string;
}

export function AdminSidebar({ activeView }: AdminSidebarProps|any) {
  const router = useRouter();
  
  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      gradient: "from-blue-500 to-indigo-600",
      href: "/dnc/admin/dashboard"
    },
    {
      id: "agents",
      label: "Agent Management",
      icon: Users,
      gradient: "from-purple-500 to-pink-600",
      href: "/dnc/admin/agents"
    },
    {
      id: "internal-dnc",
      label: "Internal DNC",
      icon: Shield,
      gradient: "from-emerald-500 to-teal-600",
      href: "/dnc/admin/internal-dnc"
    },
    {
      id: "activity",
      label: "Activity Logs",
      icon: Activity,
      gradient: "from-orange-500 to-red-600",
      href: "/dnc/admin/activity"
    },
    {
      id: "compliance-terms",
      label: "Compliance",
      icon: FileCheck,
      gradient: "from-cyan-500 to-blue-600",
      href: "/dnc/admin/compliance-terms"
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      gradient: "from-slate-500 to-slate-600",
      href: "/dnc/admin/settings"
    },
  ];

  return (
    <div className="w-72 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-6">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Admin Panel
        </h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Stats */}
      <div className="p-6 border-t border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          System Stats
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total Agents</span>
            <span className="text-sm font-bold text-gray-900">0</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">DNC Entries</span>
            <span className="text-sm font-bold text-gray-900">0</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Active Today</span>
            <span className="text-sm font-bold text-green-600">0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
