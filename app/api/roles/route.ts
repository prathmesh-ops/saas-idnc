import { NextRequest, NextResponse } from "next/server";
import { Role } from "@/types/permissions";

// Mock roles data (in production, this would come from a database)
const mockRoles: Role[] = [
  {
    id: 1,
    role_name: "Super Admin",
    role_code: "super_admin",
    description: "Full system administrator with all permissions",
    can_manage_permissions: true,
  },
  {
    id: 2,
    role_name: "Organization Admin",
    role_code: "organization_admin",
    description: "Organization administrator with full access to organization features",
    can_manage_permissions: true,
  },
  {
    id: 3,
    role_name: "Organization Sub-Admin",
    role_code: "organization_subadmin",
    description: "Sub-administrator with limited permissions as configured by organization admin",
    can_manage_permissions: false,
  },
  {
    id: 4,
    role_name: "Agent",
    role_code: "agent",
    description: "Agent with basic DNC entry and management permissions",
    can_manage_permissions: false,
  },
];

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockRoles, { status: 200 });
  } catch (error) {
    console.error("Error fetching roles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
