import { NextRequest, NextResponse } from "next/server";

// Mock user database - replace with actual database in production
const MOCK_USERS = [
  {
    id: "user_1",
    email: "admin@example.com",
    password: "admin123", // In production, use hashed passwords
    name: "Admin User",
    role: "super_admin",
    tenant_id: "tenant_default",
  },
  {
    id: "user_2",
    email: "admin@acme.com",
    password: "admin123",
    name: "Acme Admin",
    role: "super_admin",
    tenant_id: "tenant_1",
  },
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, tenant_id } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Find user
    const user = MOCK_USERS.find(
      (u) => u.email === email && u.tenant_id === tenant_id
    );

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Verify password (in production, use bcrypt.compare)
    if (user.password !== password) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate token (in production, use JWT)
    const token = `mock_token_${user.id}_${Date.now()}`;

    // Return user data (exclude password)
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      {
        user: userWithoutPassword,
        token,
        message: "Login successful",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
