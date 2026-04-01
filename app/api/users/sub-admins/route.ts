import { NextRequest, NextResponse } from "next/server";
import { SubAdmin, PaginatedSubAdminsResponse } from "@/types/permissions";

// Mock data for sub-admins (in production, this would come from a database)
let subAdmins: SubAdmin[] = [
  {
    id: 1,
    first_name: "John",
    last_name: "Doe",
    email: "john.doe@example.com",
    phone: "+1234567890",
    status: "active",
    role_code: "sub_admin",
    role_name: "Sub Admin",
    created_at: "2024-01-15T10:30:00Z",
    updated_at: "2024-01-15T10:30:00Z",
  },
  {
    id: 2,
    first_name: "Jane",
    last_name: "Smith",
    email: "jane.smith@example.com",
    phone: "+1234567891",
    status: "inactive",
    role_code: "sub_admin",
    role_name: "Sub Admin",
    created_at: "2024-01-16T14:20:00Z",
    updated_at: "2024-01-16T14:20:00Z",
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");
    const sortBy = searchParams.get("sortBy") || "created_at";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Filter sub-admins
    let filtered = [...subAdmins];

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (admin) =>
          admin.first_name.toLowerCase().includes(searchLower) ||
          admin.last_name.toLowerCase().includes(searchLower) ||
          admin.email.toLowerCase().includes(searchLower) ||
          (admin.phone && admin.phone.includes(search))
      );
    }

    // Apply status filter
    if (status && status !== "all") {
      filtered = filtered.filter((admin) => admin.status === status);
    }

    // Sort
    filtered.sort((a, b) => {
      const aValue = a[sortBy as keyof SubAdmin];
      const bValue = b[sortBy as keyof SubAdmin];
      
      if (aValue === undefined || bValue === undefined) return 0;
      
      if (sortOrder === "desc") {
        return bValue > aValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });

    // Paginate
    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedData = filtered.slice(startIndex, endIndex);

    const response: PaginatedSubAdminsResponse = {
      data: paginatedData,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error fetching sub-admins:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, password } = body;

    // Validation
    if (!firstName || !lastName || !email || !phone || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingAdmin = subAdmins.find((admin) => admin.email === email);
    if (existingAdmin) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    // Create new sub-admin
    const newSubAdmin: SubAdmin = {
      id: Math.max(...subAdmins.map((a) => a.id), 0) + 1,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      status: "active",
      role_code: "sub_admin",
      role_name: "Sub Admin",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    subAdmins.push(newSubAdmin);

    return NextResponse.json(newSubAdmin, { status: 201 });
  } catch (error) {
    console.error("Error creating sub-admin:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
