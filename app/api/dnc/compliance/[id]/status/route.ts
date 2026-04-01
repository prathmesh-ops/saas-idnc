import { NextRequest, NextResponse } from "next/server";

// Mock compliance records storage (in production, this would come from a database)
const COMPLIANCE_RECORDS: Record<string, any[]> = {
  default: [
    {
      id: "1",
      title: "TCPA Compliance Guidelines",
      compliance_type: "TCPA",
      version: "2.1",
      description: "Updated TCPA guidelines for 2024 including new consent requirements and call frequency limits.",
      key_points: [
        "Express written consent required for marketing calls",
        "Maximum 3 calls per day to existing customers",
        "Consent revocation mechanism must be available",
        "Call time restrictions: 8 AM to 9 PM local time"
      ],
      reference_url: "https://www.fcc.gov/tcpa",
      effective_date: "2024-01-01",
      status: "Active",
      created_at: new Date().toISOString(),
    },
  ],
};

// PATCH /api/dnc/compliance/[id]/status - Update compliance status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = request.headers.get("x-tenant-id") || "default";
    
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
