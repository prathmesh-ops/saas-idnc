import { NextRequest, NextResponse } from "next/server";
import { UserWithPermissions, UserPermissions } from "@/types/permissions";

// Mock current user permissions (in production, this would come from JWT token and database)
const mockCurrentUserPermissions: UserWithPermissions = {
  user: {
    id: 1,
    first_name: "John",
    last_name: "SubAdmin",
    email: "subadmin@example.com",
    role_code: "organization_subadmin",
    role_name: "Organization Sub-Admin",
    status: "active",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
};

export async function GET(request: NextRequest) {
  try {
    // In production, extract user info from JWT token
    const authHeader = request.headers.get("authorization");
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // For demo purposes, return mock data
    // In production, validate token and fetch user permissions from database
    
    // Mock different users based on token
    const token = authHeader.split(" ")[1];
    
    // Mock different users based on token
    if (token.includes("admin")) {
      mockCurrentUserPermissions.user.role_code = "organization_admin";
      mockCurrentUserPermissions.user.role_name = "Organization Admin";
      mockCurrentUserPermissions.user.id = 2;
      mockCurrentUserPermissions.user.first_name = "Admin";
      mockCurrentUserPermissions.user.email = "admin@example.com";
      
      // Admin has full permissions
      Object.keys(mockCurrentUserPermissions.permissions).forEach(module => {
        Object.keys(mockCurrentUserPermissions.permissions[module]).forEach(action => {
          mockCurrentUserPermissions.permissions[module][action] = true;
        });
      });
    } else if (token.includes("agent_no_permissions")) {
      // Agent with no permissions - for testing the no-access scenario
      mockCurrentUserPermissions.user.role_code = "agent";
      mockCurrentUserPermissions.user.role_name = "Agent";
      mockCurrentUserPermissions.user.id = 3;
      mockCurrentUserPermissions.user.first_name = "Agent";
      mockCurrentUserPermissions.user.email = "agent@example.com";
      
      // Agent has NO permissions
      Object.keys(mockCurrentUserPermissions.permissions).forEach(module => {
        Object.keys(mockCurrentUserPermissions.permissions[module]).forEach(action => {
          mockCurrentUserPermissions.permissions[module][action] = false;
        });
      });
    } else if (token.includes("agent")) {
      mockCurrentUserPermissions.user.role_code = "agent";
      mockCurrentUserPermissions.user.role_name = "Agent";
      mockCurrentUserPermissions.user.id = 3;
      mockCurrentUserPermissions.user.first_name = "Agent";
      mockCurrentUserPermissions.user.email = "agent@example.com";
      
      // Agent has limited permissions
      Object.keys(mockCurrentUserPermissions.permissions).forEach(module => {
        Object.keys(mockCurrentUserPermissions.permissions[module]).forEach(action => {
          mockCurrentUserPermissions.permissions[module][action] = action === "read" || action === "view_own";
        });
      });
    } else {
      // Default to sub-admin
      mockCurrentUserPermissions.user.role_code = "organization_subadmin";
      mockCurrentUserPermissions.user.role_name = "Organization Sub-Admin";
      mockCurrentUserPermissions.user.id = 1;
      mockCurrentUserPermissions.user.first_name = "SubAdmin";
      mockCurrentUserPermissions.user.email = "subadmin@example.com";
      
      // Sub-admin has limited permissions
      Object.keys(mockCurrentUserPermissions.permissions).forEach(module => {
        Object.keys(mockCurrentUserPermissions.permissions[module]).forEach(action => {
          mockCurrentUserPermissions.permissions[module][action] = action === "read" || action === "view_own";
        });
      });
    }

    return NextResponse.json(mockCurrentUserPermissions, { status: 200 });
  } catch (error) {
    console.error("Error fetching current user permissions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
