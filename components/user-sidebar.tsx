"use client";

import { Plus, Search, FileText, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

interface UserSidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  stats?: {
    totalEntries?: number;
    thisMonth?: number;
  };
}

export function UserSidebar({ activeView, onViewChange, stats }: UserSidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Defer usePathname usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // Don't render until mounted to avoid SSR issues
  }

  const menuItems = [
    {
      id: "dashboard",
      label: "Home",
      icon: Home,
      gradient: "from-slate-500 to-slate-600",
      route: "/dnc/agent/dashboard",
    },
    {
      id: "add",
      label: "Add to IDNC",
      icon: Plus,
      gradient: "from-blue-500 to-indigo-600",
      route: "/dnc/agent/add-entry",
    },
    {
      id: "verify",
      label: "Verify Numbers",
      icon: Search,
      gradient: "from-emerald-500 to-teal-600",
      route: "/dnc/agent/verify",
    },
    {
      id: "entries",
      label: "My Entries",
      icon: FileText,
      gradient: "from-purple-500 to-pink-600",
      route: "/dnc/agent/my-entries",
    },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-6">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Navigation
        </h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.route || activeView === item.id;
            return (
              <Link
                key={item.id}
                href={item.route}
                prefetch={true}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Quick Stats */}
      <div className="p-6 border-t border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Quick Stats
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total Entries</span>
            <span className="text-sm font-bold text-gray-900">{stats?.totalEntries || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">This Month</span>
            <span className="text-sm font-bold text-gray-900">{stats?.thisMonth || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
