import { NextRequest, NextResponse } from "next/server";
import { RolePermissionsResponse, UserPermissions } from "@/types/permissions";

// Mock role permissions data (in production, this would come from a database)
const mockRolePermissions: Record<number, RolePermissionsResponse> = {
  1: {
    role: {
      id: 1,
      role_name: "Super Admin",
      role_code: "super_admin",
    },
    permissions: {
      dnc_entries: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      dnc_agents: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
        view_verification_history: true,
        view_own_verifications: true,
      },
      compliance: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      reports: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      settings: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
    },
  },
  2: {
    role: {
      id: 2,
      role_name: "Organization Admin",
      role_code: "organization_admin",
    },
    permissions: {
      dnc_entries: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      dnc_agents: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
        view_verification_history: true,
        view_own_verifications: true,
      },
      compliance: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      reports: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
      settings: {
        create: true,
        read: true,
        update: true,
        delete: true,
        view_all: true,
        view_own: true,
      },
    },
  },
  3: {
    role: {
      id: 3,
      role_name: "Organization Sub-Admin",
      role_code: "organization_subadmin",
    },
    permissions: {
      dnc_entries: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      dnc_agents: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
        view_verification_history: false,
        view_own_verifications: true,
      },
      compliance: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      reports: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      settings: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
    },
  },
  4: {
    role: {
      id: 4,
      role_name: "Agent",
      role_code: "agent",
    },
    permissions: {
      dnc_entries: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      dnc_agents: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
        view_verification_history: false,
        view_own_verifications: true,
      },
      compliance: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      reports: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
      settings: {
        create: false,
        read: true,
        update: false,
        delete: false,
        view_all: false,
        view_own: true,
      },
    },
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const roleId = parseInt(params.id);
    
    if (isNaN(roleId)) {
      return NextResponse.json(
        { error: "Invalid role ID format" },
        { status: 400 }
      );
    }

    const rolePermissions = mockRolePermissions[roleId];
    
    if (!rolePermissions) {
      return NextResponse.json(
        { error: "Role not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rolePermissions, { status: 200 });
  } catch (error) {
    console.error("Error fetching role permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const roleId = parseInt(params.id);
    
    if (isNaN(roleId)) {
      return NextResponse.json(
        { error: "Invalid role ID format" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { permissions } = body;

    if (!permissions || typeof permissions !== 'object') {
      return NextResponse.json(
        { error: "Invalid permissions data" },
        { status: 400 }
      );
    }

    // Update mock data
    mockRolePermissions[roleId] = {
      role: mockRolePermissions[roleId].role,
      permissions: permissions,
    };

    const response = {
      role_id: roleId,
      updated_count: Object.keys(permissions).reduce((count, module) => {
        return count + Object.keys(permissions[module] || {}).length;
      }, 0),
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error updating role permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
