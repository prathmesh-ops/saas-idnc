"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  Activity,
  Database,
  Shield,
  UserPlus,
  Upload,
  Download
} from "lucide-react";
import { PermissionGate, AnyPermissionGate } from "@/components/permissions/PermissionGate";

interface AdminSidebarWithPermissionsProps {
  activeView?: string;
}

export function AdminSidebarWithPermissions({ activeView }: AdminSidebarWithPermissionsProps) {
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
          {isCollapsed ? 'DNC' : 'DNC Admin'}
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-1 px-3">
          {/* Dashboard - Always visible */}
          <Link
            href="/dnc/admin/dashboard"
            prefetch={true}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              isActive('/dnc/admin/dashboard')
                ? 'bg-white/20'
                : 'hover:bg-white/10'
            }`}
          >
            <LayoutDashboard className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span>Dashboard</span>}
          </Link>

          {/* DNC Entries Section */}
          <AnyPermissionGate 
            module="dnc_entries" 
            actions={["read", "create", "update", "delete"]}
          >
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  DNC Entries
                </p>
              )}
              
              <PermissionGate module="dnc_entries" action="view_all">
                <Link
                  href="/dnc/admin/internal-dnc"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/internal-dnc')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Database className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Internal DNC</span>}
                </Link>
              </PermissionGate>

              <PermissionGate module="dnc_entries" action="bulk_import">
                <Link
                  href="/dnc/admin/bulk-import"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/bulk-import')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Upload className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Bulk Import</span>}
                </Link>
              </PermissionGate>

              <PermissionGate module="dnc_entries" action="export">
                <Link
                  href="/dnc/admin/export-entries"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/export-entries')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Download className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Export Data</span>}
                </Link>
              </PermissionGate>
            </div>
          </AnyPermissionGate>

          {/* Agent Management Section */}
          <AnyPermissionGate 
            module="dnc_agents" 
            actions={["read", "create", "update", "delete"]}
          >
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Agent Management
                </p>
              )}
              
              <PermissionGate module="dnc_agents" action="read">
                <Link
                  href="/dnc/admin/agents"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/agents')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Users className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>View Agents</span>}
                </Link>
              </PermissionGate>

              <PermissionGate module="dnc_agents" action="create">
                <Link
                  href="/dnc/admin/agents/create"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/agents/create')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <UserPlus className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Add Agent</span>}
                </Link>
              </PermissionGate>

              <PermissionGate module="dnc_agents" action="bulk_import">
                <Link
                  href="/dnc/admin/agents/bulk-import"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/agents/bulk-import')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Upload className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Bulk Import</span>}
                </Link>
              </PermissionGate>
            </div>
          </AnyPermissionGate>

          {/* Compliance Section */}
          <AnyPermissionGate 
            module="dnc_compliance" 
            actions={["read", "manage_terms", "view_audit_logs"]}
          >
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Compliance
                </p>
              )}
              
              <PermissionGate module="dnc_compliance" action="manage_terms">
                <Link
                  href="/dnc/admin/compliance-terms"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/compliance-terms')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <FileText className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Manage Terms</span>}
                </Link>
              </PermissionGate>

              <PermissionGate module="dnc_compliance" action="view_audit_logs">
                <Link
                  href="/dnc/admin/audit-logs"
                  prefetch={true}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dnc/admin/audit-logs')
                      ? 'bg-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Shield className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>Audit Logs</span>}
                </Link>
              </PermissionGate>
            </div>
          </AnyPermissionGate>

          {/* Activity Section */}
          <PermissionGate module="dnc_activity" action="view">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Activity
                </p>
              )}
              
              <Link
                href="/dnc/admin/activity"
                prefetch={true}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/admin/activity')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <Activity className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>Activity Log</span>}
              </Link>
            </div>
          </PermissionGate>

          {/* Settings - Organization Admin only */}
          <PermissionGate module="dnc_agents" action="create">
            <div className="pt-4">
              {!isCollapsed && (
                <p className="px-3 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
                  Settings
                </p>
              )}
              
              <Link
                href="/dnc/admin/settings"
                prefetch={true}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/dnc/admin/settings')
                    ? 'bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <Settings className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>Settings</span>}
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
