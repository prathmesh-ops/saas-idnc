import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock DNC entries database - replace with actual database in production
const DNC_ENTRIES: Record<string, any[]> = {
  tenant_default: [],
  tenant_1: [],
  tenant_2: [],
};

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("user_id");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    // Get entries for this tenant
    let entries = DNC_ENTRIES[tenantId] || [];

    // Filter by user if specified
    if (userId) {
      entries = entries.filter((entry) => entry.user_id === userId);
    }

    // Filter by status if specified
    if (status) {
      entries = entries.filter((entry) => entry.status === status);
    }

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      entries = entries.filter(
        (entry) =>
          entry.phone_number.includes(search) ||
          entry.first_name?.toLowerCase().includes(searchLower) ||
          entry.last_name?.toLowerCase().includes(searchLower) ||
          entry.email?.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({
      entries,
      total: entries.length,
      tenant_id: tenantId,
    });
  } catch (error) {
    console.error("DNC entries fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch DNC entries" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      user_id,
      phone_number,
      first_name,
      last_name,
      email,
      address,
      city,
      state,
      zip,
    } = body;

    // Validate required fields
    if (!user_id || !phone_number) {
      return NextResponse.json(
        { error: "Missing required fields: user_id, phone_number" },
        { status: 400 }
      );
    }

    // Create new entry
    const newEntry = {
      id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tenant_id: tenantId,
      user_id,
      phone_number,
      first_name: first_name || "",
      last_name: last_name || "",
      email: email || "",
      address: address || "",
      city: city || "",
      state: state || "",
      zip: zip || "",
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Add to database
    if (!DNC_ENTRIES[tenantId]) {
      DNC_ENTRIES[tenantId] = [];
    }
    DNC_ENTRIES[tenantId].push(newEntry);

    return NextResponse.json(
      {
        message: "DNC entry created successfully",
        entry: newEntry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("DNC entry creation error:", error);
    return NextResponse.json(
      { error: "Failed to create DNC entry" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const entryId = searchParams.get("id");

    if (!entryId) {
      return NextResponse.json(
        { error: "Missing entry ID" },
        { status: 400 }
      );
    }

    // Find and remove entry
    const entries = DNC_ENTRIES[tenantId] || [];
    const index = entries.findIndex((e) => e.id === entryId);

    if (index === -1) {
      return NextResponse.json(
        { error: "Entry not found" },
        { status: 404 }
      );
    }

    // Verify entry belongs to this tenant
    if (entries[index].tenant_id !== tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - Entry belongs to different tenant" },
        { status: 403 }
      );
    }

    entries.splice(index, 1);

    return NextResponse.json({
      message: "DNC entry deleted successfully",
    });
  } catch (error) {
    console.error("DNC entry deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete DNC entry" },
      { status: 500 }
    );
  }
}
