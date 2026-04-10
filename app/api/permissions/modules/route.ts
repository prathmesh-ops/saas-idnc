import { NextRequest, NextResponse } from "next/server";
import { PermissionModule, Permission } from "@/types/permissions";

// Mock permission modules data (in production, this would come from a database)
const mockPermissionModules: PermissionModule[] = [
  {
    id: 1,
    module_code: "dnc_dashboard",
    module_name: "Dashboard",
    permissions: [
      { id: 1, code: "view", name: "View Dashboard" },
      { id: 2, code: "view_analytics", name: "View Analytics" },
      { id: 3, code: "view_reports", name: "View Reports" },
    ],
  },
  {
    id: 2,
    module_code: "dnc_entries",
    module_name: "DNC Entries",
    permissions: [
      { id: 10, code: "create", name: "Create IDNC Entry" },
      { id: 11, code: "read", name: "View IDNC Entries" },
      { id: 12, code: "update", name: "Update IDNC Entry" },
      { id: 13, code: "activate", name: "Activate IDNC Entry" },
      { id: 14, code: "deactivate", name: "Deactivate IDNC Entry" },
      { id: 15, code: "bulk_import", name: "Bulk Import Entries" },
      { id: 16, code: "export", name: "Export Entries" },
      { id: 17, code: "view_own_only", name: "View Own Entries Only" },
    ],
  },
  {
    id: 3,
    module_code: "dnc_agents",
    module_name: "User Management",
    permissions: [
      { id: 30, code: "read", name: "View Agents" },
      { id: 31, code: "activate", name: "Activate Agent" },
      { id: 32, code: "deactivate", name: "Deactivate Agent" },
      { id: 33, code: "view_own_profile", name: "View Own Profile" },
      { id: 34, code: "reset_password", name: "Reset Password" },
    ],
  },
  {
    id: 4,
    module_code: "dnc_activity",
    module_name: "Activity Logs",
    permissions: [
      { id: 40, code: "view", name: "View Activity" },
      { id: 41, code: "filter_by_user", name: "Filter By User" },
      { id: 42, code: "filter_by_date", name: "Filter By Date" },
      { id: 43, code: "export", name: "Export Activity" },
    ],
  },
  {
    id: 5,
    module_code: "dnc_internal_registry",
    module_name: "Internal Registry",
    permissions: [
      { id: 50, code: "view", name: "View Internal IDNC" },
    ],
  },
  {
    id: 6,
    module_code: "dnc_federal_registry",
    module_name: "Federal Registry",
    permissions: [
      { id: 60, code: "sync", name: "Manage Sync Settings" },
      { id: 61, code: "view_status", name: "View Sync Status" },
    ],
  },
  {
    id: 7,
    module_code: "dnc_compliance",
    module_name: "Compliance",
    permissions: [
      { id: 70, code: "view_terms", name: "View Compliance" },
      { id: 71, code: "accept_terms", name: "Accept Terms" },
      { id: 72, code: "view_audit_logs", name: "View Audit Logs" },
      { id: 73, code: "manage_terms", name: "Manage Compliance Terms" },
    ],
  },
  {
    id: 8,
    module_code: "dnc_reports",
    module_name: "Reports",
    permissions: [
      { id: 80, code: "view", name: "View Reports" },
      { id: 81, code: "export", name: "Export Reports" },
    ],
  },
];

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockPermissionModules, { status: 200 });
  } catch (error) {
    console.error("Error fetching permission modules:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
