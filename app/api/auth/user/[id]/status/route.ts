import { NextRequest, NextResponse } from "next/server";

// Mock user data (in production, this would come from a database)
const users = [
  {
    id: 1,
    email: "admin@example.com",
    status: "active",
    role_code: "organization_admin",
  },
  {
    id: 2,
    email: "agent@example.com",
    status: "inactive", // This user is deactivated
    role_code: "agent",
  },
  {
    id: 3,
    email: "subadmin@example.com",
    status: "suspended", // This user is suspended
    role_code: "sub_admin",
  },
];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      );
    }

    const user = users.find((u) => u.id === id);
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Return user status
    return NextResponse.json({
      id: user.id,
      email: user.email,
      status: user.status,
      role_code: user.role_code,
    }, { status: 200 });
  } catch (error) {
    console.error("Error checking user status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
