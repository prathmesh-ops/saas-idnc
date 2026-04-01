import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock compliance records database
const COMPLIANCE_RECORDS: Record<string, any[]> = {
  tenant_default: [
    {
      id: "comp_1",
      title: "TCPA Compliance Guidelines",
      type: "TCPA",
      version: "1.0",
      description: "Telephone Consumer Protection Act compliance requirements",
      key_points: [
        "Obtain prior express written consent before making calls",
        "Maintain internal Do Not Call list",
        "Honor opt-out requests immediately",
        "Keep records of consent for at least 4 years",
      ],
      reference_url: "https://www.fcc.gov/tcpa",
      effective_date: "2024-01-01",
      status: "Active",
      created_at: new Date().toISOString(),
    },
  ],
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
    const status = searchParams.get("status");
    const type = searchParams.get("type");

    // Get compliance records for this tenant
    let records = COMPLIANCE_RECORDS[tenantId] || [];

    // Filter by status
    if (status) {
      records = records.filter((record) => record.status === status);
    }

    // Filter by type
    if (type) {
      records = records.filter((record) => record.type === type);
    }

    return NextResponse.json({
      records,
      total: records.length,
      tenant_id: tenantId,
    });
  } catch (error) {
    console.error("Compliance records fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch compliance records" },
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
      title,
      type,
      version,
      description,
      key_points,
      reference_url,
      effective_date,
    } = body;

    // Validate required fields
    if (!title || !type || !version) {
      return NextResponse.json(
        { error: "Missing required fields: title, type, version" },
        { status: 400 }
      );
    }

    // Create new compliance record
    const newRecord = {
      id: `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tenant_id: tenantId,
      title,
      type,
      version,
      description: description || "",
      key_points: key_points || [],
      reference_url: reference_url || "",
      effective_date: effective_date || new Date().toISOString().split("T")[0],
      status: "Active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Add to database
    if (!COMPLIANCE_RECORDS[tenantId]) {
      COMPLIANCE_RECORDS[tenantId] = [];
    }
    COMPLIANCE_RECORDS[tenantId].push(newRecord);

    return NextResponse.json(
      {
        message: "Compliance record created successfully",
        record: newRecord,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Compliance record creation error:", error);
    return NextResponse.json(
      { error: "Failed to create compliance record" },
      { status: 500 }
    );
  }
}

// PATCH /api/dnc/compliance/[id]/status - Update compliance status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = request.headers.get("x-tenant-id");
    
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const id = params.id;
    const body = await request.json();
    const { status } = body;

    if (!status || !["active", "archived"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be 'active' or 'archived'" },
        { status: 400 }
      );
    }

    // Get compliance records for this tenant
    const records = COMPLIANCE_RECORDS[tenantId] || [];
    const recordIndex = records.findIndex((record) => record.id === id);

    if (recordIndex === -1) {
      return NextResponse.json(
        { error: "Compliance record not found" },
        { status: 404 }
      );
    }

    // Update the status
    records[recordIndex].status = status === "active" ? "Active" : "Archived";
    records[recordIndex].updated_at = new Date().toISOString();

    return NextResponse.json({
      message: `Compliance record ${status === "active" ? "activated" : "archived"} successfully`,
      record: records[recordIndex],
    });
  } catch (error) {
    console.error("Compliance status update error:", error);
    return NextResponse.json(
      { error: "Failed to update compliance status" },
      { status: 500 }
    );
  }
}
