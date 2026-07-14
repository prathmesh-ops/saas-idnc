"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  CheckCircle,
  User,
  Activity,
  BookOpen
} from "lucide-react";
import { PermissionGate } from "@/components/permissions/PermissionGate";

export function AgentSidebarWithPermissions() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Defer usePathname usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // Don't render until mounted to avoid SSR issues
  }

  const isActive = (path: string) => pathname === path;

  return (
    <aside className={`bg-gradient-to-b from-[#1F56A3] to-[#192B42] text-white h-screen flex flex-col transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
      {/* Logo Section */}
      <div className="p-6 border-b border-white/10">
        <h2 className={`font-bold transition-all ${isCollapsed ? 'text-sm' : 'text-xl'}`}>
          {isCollapsed ? 'DNC' : 'DNC Agent'}
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-1 px-3">
          {/* Dashboard - Visible if user has view permission */}
          <PermissionGate module="dnc_dashboard" action="view">
            <Link
              href="/dnc/agent/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('/dnc/agent/dashboard')
                  ? 'bg-white/20'
                  : 'hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && <span>Dashboard</span>}
            </Link>
          </PermissionGate>

          {/* DNC Entries Section */}
          <PermissionGate module="dnc_entries" action="read">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  DNC Entries
                </p>
              )}
              
              {/* Add Entry - Only if user can create */}
              <PermissionGate module="dnc_entries" action="create">
                <Link
                  href="/dnc/agent/add-entry"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/agent/add-entry')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <PlusCircle className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Add Entry</span>}
                </Link>
              </PermissionGate>

              {/* My Entries - Only if user can view own entries */}
              <PermissionGate module="dnc_entries" action="view_own_only">
                <Link
                  href="/dnc/agent/my-entries"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/agent/my-entries')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <FileText className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>My Entries</span>}
                </Link>
              </PermissionGate>
            </div>
          </PermissionGate>

          {/* Verification Section */}
          <PermissionGate module="dnc_verification" action="verify">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Verification
                </p>
              )}
              
              <Link
                href="/dnc/agent/verification"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/agent/verification')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>Verify Numbers</span>}
              </Link>

              <PermissionGate module="dnc_verification" action="view_verification_history">
                <Link
                  href="/dnc/agent/verification-history"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/agent/verification-history')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Activity className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>History</span>}
                </Link>
              </PermissionGate>
            </div>
          </PermissionGate>

          {/* Training Section */}
          <PermissionGate module="training" action="view">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Training
                </p>
              )}
              
              <Link
                href="/dnc/agent/training"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/agent/training')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <BookOpen className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>My Training</span>}
              </Link>
            </div>
          </PermissionGate>

          {/* Activity Section - Only if can view own activity */}
          <PermissionGate module="dnc_activity" action="view_own_activity">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Activity
                </p>
              )}
              
              <Link
                href="/dnc/agent/my-activity"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/agent/my-activity')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <Activity className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>My Activity</span>}
              </Link>
            </div>
          </PermissionGate>

          {/* Profile - Always visible */}
          <PermissionGate module="dnc_agents" action="view_own_profile">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Account
                </p>
              )}
              
              <Link
                href="/dnc/agent/profile"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/agent/profile')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <User className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>My Profile</span>}
              </Link>
            </div>
          </PermissionGate>
        </div>
      </nav>

      {/* Collapse Toggle */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition-colors"
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>
    </aside>
  );
}
