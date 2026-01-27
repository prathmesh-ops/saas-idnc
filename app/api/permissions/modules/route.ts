import { NextRequest, NextResponse } from "next/server";
import { PermissionModule, Permission } from "@/types/permissions";

// Mock permission modules data (in production, this would come from a database)
const mockPermissionModules: PermissionModule[] = [
  {
    id: 1,
    module_code: "dnc_entries",
    module_name: "DNC Entries",
    permissions: [
      { id: 1, code: "create", name: "Create Entries" },
      { id: 2, code: "read", name: "View Entries" },
      { id: 3, code: "update", name: "Update Entries" },
      { id: 4, code: "delete", name: "Delete Entries" },
      { id: 5, code: "view_all", name: "View All Entries" },
      { id: 6, code: "view_own", name: "View Own Entries" },
    ],
  },
  {
    id: 2,
    module_code: "dnc_agents",
    module_name: "DNC Agents",
    permissions: [
      { id: 7, code: "create", name: "Create Agents" },
      { id: 8, code: "read", name: "View Agents" },
      { id: 9, code: "update", name: "Update Agents" },
      { id: 10, code: "delete", name: "Delete Agents" },
      { id: 11, code: "view_all", name: "View All Agents" },
      { id: 12, code: "view_own", name: "View Own Agents" },
      { id: 31, code: "view_verification_history", name: "View Verification History" },
      { id: 32, code: "view_own_verifications", name: "View Own Verifications Only" },
    ],
  },
  {
    id: 3,
    module_code: "compliance",
    module_name: "Compliance Management",
    permissions: [
      { id: 13, code: "create", name: "Create Compliance" },
      { id: 14, code: "read", name: "View Compliance" },
      { id: 15, code: "update", name: "Update Compliance" },
      { id: 16, code: "delete", name: "Delete Compliance" },
      { id: 17, code: "view_all", name: "View All Compliance" },
      { id: 18, code: "view_own", name: "View Own Compliance" },
    ],
  },
  {
    id: 4,
    module_code: "reports",
    module_name: "Reports & Analytics",
    permissions: [
      { id: 19, code: "create", name: "Create Reports" },
      { id: 20, code: "read", name: "View Reports" },
      { id: 21, code: "update", name: "Update Reports" },
      { id: 22, code: "delete", name: "Delete Reports" },
      { id: 23, code: "view_all", name: "View All Reports" },
      { id: 24, code: "view_own", name: "View Own Reports" },
    ],
  },
  {
    id: 5,
    module_code: "settings",
    module_name: "Settings & Configuration",
    permissions: [
      { id: 25, code: "create", name: "Create Settings" },
      { id: 26, code: "read", name: "View Settings" },
      { id: 27, code: "update", name: "Update Settings" },
      { id: 28, code: "delete", name: "Delete Settings" },
      { id: 29, code: "view_all", name: "View All Settings" },
      { id: 30, code: "view_own", name: "View Own Settings" },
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
