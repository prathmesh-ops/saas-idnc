"use client";

import { useRouter } from "next/navigation";
import { LayoutDashboard, Users, Shield, Activity, FileCheck, Settings } from "lucide-react";
import Image from "next/image";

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
    <div className="w-72 bg-slate-900 h-full overflow-y-auto flex flex-col">
      {/* Logo Header */}
      <div className="p-2 border-b bg-slate-100 border-slate-800">
        <div className="flex flex-col items-center gap-2">
          <div className="justify-center flex rounded-xl">
            <Image src={"/dnc-logo.png"} width={160} height={54} alt="DNC Logo"/>
          </div>
          {/* <div className="flex gap-2 items-center">
            <div className="text-sm font-semibold text-gray-800">Admin Portal:</div>
            <div className="text-xs text-gray-800">DNC Management</div>
          </div> */}
        </div>
      </div>

      {/* Main Menu Label */}
      <div className="px-5 pt-5 pb-2">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Main Menu</span>
      </div>

      {/* Navigation */}
      <nav className="px-3 space-y-1 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-cyan-500 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400"}`} />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Settings Section */}
      <div className="px-5 py-4 border-t border-slate-800">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Settings</span>
      </div>
    </div>
  );
}
