import { NextRequest, NextResponse } from "next/server";
import { UserWithPermissions, UserPermissions } from "@/types/permissions";

// Mock user permissions data (in production, this would come from a database)
const mockUserPermissions: Record<number, UserPermissions> = {
  1: {
    dnc_entries: {
      create: true,
      read: true,
      update: true,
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
  2: {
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
  3: {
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
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = parseInt(params.id);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "Invalid user ID format" },
        { status: 400 }
      );
    }

    // In production, fetch from database
    const userPermissions = mockUserPermissions[userId] || {};
    
    // Mock user data (in production, this would come from database)
    const mockUser = {
      id: userId,
      first_name: "User",
      last_name: userId === 1 ? "SubAdmin" : userId === 2 ? "Admin" : "Agent",
      email: `user${userId}@example.com`,
      role_code: userId === 1 ? "organization_subadmin" : userId === 2 ? "organization_admin" : "agent",
      role_name: userId === 1 ? "Organization Sub-Admin" : userId === 2 ? "Organization Admin" : "Agent",
      status: "active" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const response: UserWithPermissions = {
      user: mockUser,
      permissions: userPermissions,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error fetching user permissions:", error);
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
    const userId = parseInt(params.id);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "Invalid user ID format" },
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

    // In production, update database
    mockUserPermissions[userId] = permissions;

    const response = {
      user_id: userId,
      updated_count: Object.keys(permissions).reduce((count, module) => {
        return count + Object.keys(permissions[module] || {}).length;
      }, 0),
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error updating user permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = parseInt(params.id);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "Invalid user ID format" },
        { status: 400 }
      );
    }

    // Reset user permissions to role defaults
    // In production, this would fetch from role and apply default permissions
    const defaultPermissions: UserPermissions = {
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
    };

    // Update mock data
    mockUserPermissions[userId] = defaultPermissions;

    const response = {
      user_id: userId,
      role_code: userId === 1 ? "organization_subadmin" : userId === 2 ? "organization_admin" : "agent",
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error resetting user permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
