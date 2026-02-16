import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock deactivation requests database
const DEACTIVATION_REQUESTS: Record<string, any[]> = {
  tenant_default: [],
  tenant_1: [],
  tenant_2: [],
};

// Mock DNC entries database
const DNC_ENTRIES: Record<string, any[]> = {
  tenant_default: [],
  tenant_1: [],
  tenant_2: [],
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const requestId = params.id;
    const body = await request.json();
    const { action, admin_id, admin_name, admin_notes } = body;

    // Validate action
    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'reject'" },
        { status: 400 }
      );
    }

    // Find the request
    const requests = DEACTIVATION_REQUESTS[tenantId] || [];
    const requestIndex = requests.findIndex((req) => req.id === requestId);

    if (requestIndex === -1) {
      return NextResponse.json(
        { error: "Deactivation request not found" },
        { status: 404 }
      );
    }

    const deactivationRequest = requests[requestIndex];

    // Verify request belongs to this tenant
    if (deactivationRequest.tenant_id !== tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - Request belongs to different tenant" },
        { status: 403 }
      );
    }

    // Update request status
    deactivationRequest.status = action;
    deactivationRequest.reviewed_at = new Date().toISOString();
    deactivationRequest.reviewed_by_id = admin_id;
    deactivationRequest.reviewed_by_name = admin_name;
    deactivationRequest.admin_notes = admin_notes || null;
    deactivationRequest.updated_at = new Date().toISOString();

    // If approved, actually deactivate the DNC entry
    if (action === "approve") {
      const entries = DNC_ENTRIES[tenantId] || [];
      const entryIndex = entries.findIndex((e) => e.id === deactivationRequest.entry_id);

      if (entryIndex === -1) {
        return NextResponse.json(
          { error: "Associated DNC entry not found" },
          { status: 404 }
        );
      }

      // Verify entry belongs to this tenant
      if (entries[entryIndex].tenant_id !== tenantId) {
        return NextResponse.json(
          { error: "Unauthorized - Entry belongs to different tenant" },
          { status: 403 }
        );
      }

      // Deactivate the entry
      entries[entryIndex].status = "inactive";
    }

    // TODO: Send notification to requesting agent about the decision
    // This would integrate with your notification service

    return NextResponse.json({
      message: `Deactivation request ${action}d successfully`,
      request: deactivationRequest,
    });
  } catch (error) {
    console.error("Deactivation request review error:", error);
    return NextResponse.json(
      { error: "Failed to process deactivation request" },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const tenantId = cookieStore.get("tenant_id")?.value;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - No tenant context" },
        { status: 401 }
      );
    }

    const requestId = params.id;

    // Find the request
    const requests = DEACTIVATION_REQUESTS[tenantId] || [];
    const deactivationRequest = requests.find((req) => req.id === requestId);

    if (!deactivationRequest) {
      return NextResponse.json(
        { error: "Deactivation request not found" },
        { status: 404 }
      );
    }

    // Verify request belongs to this tenant
    if (deactivationRequest.tenant_id !== tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - Request belongs to different tenant" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      request: deactivationRequest,
    });
  } catch (error) {
    console.error("Deactivation request fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch deactivation request" },
      { status: 500 }
    );
  }
}
