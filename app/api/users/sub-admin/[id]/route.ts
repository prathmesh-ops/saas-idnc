import { NextRequest, NextResponse } from "next/server";
import { SubAdmin } from "@/types/permissions";

// Mock data (in production, this would come from a database)
// This should be shared with the main route, but for simplicity we'll mock it here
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

    const subAdmin = subAdmins.find((admin) => admin.id === id);
    
    if (!subAdmin) {
      return NextResponse.json(
        { error: "Sub-admin not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(subAdmin, { status: 200 });
  } catch (error) {
    console.error("Error fetching sub-admin:", error);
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
    const id = parseInt(params.id);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { firstName, lastName, email, phone, status } = body;

    const subAdminIndex = subAdmins.findIndex((admin) => admin.id === id);
    
    if (subAdminIndex === -1) {
      return NextResponse.json(
        { error: "Sub-admin not found" },
        { status: 404 }
      );
    }

    // Update sub-admin
    const updatedSubAdmin: SubAdmin = {
      ...subAdmins[subAdminIndex],
      first_name: firstName || subAdmins[subAdminIndex].first_name,
      last_name: lastName || subAdmins[subAdminIndex].last_name,
      email: email || subAdmins[subAdminIndex].email,
      phone: phone || subAdmins[subAdminIndex].phone,
      status: status || subAdmins[subAdminIndex].status,
      updated_at: new Date().toISOString(),
    };

    subAdmins[subAdminIndex] = updatedSubAdmin;

    return NextResponse.json(updatedSubAdmin, { status: 200 });
  } catch (error) {
    console.error("Error updating sub-admin:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const subAdminIndex = subAdmins.findIndex((admin) => admin.id === id);
    
    if (subAdminIndex === -1) {
      return NextResponse.json(
        { error: "Sub-admin not found" },
        { status: 404 }
      );
    }

    // Remove sub-admin
    const deletedSubAdmin = subAdmins[subAdminIndex];
    subAdmins.splice(subAdminIndex, 1);

    return NextResponse.json(
      { 
        message: "Sub-admin deleted successfully",
        deletedSubAdmin 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting sub-admin:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
