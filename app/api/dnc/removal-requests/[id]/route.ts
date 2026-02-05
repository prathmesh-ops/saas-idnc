import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock removal requests database
const REMOVAL_REQUESTS: Record<string, any[]> = {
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
    const requests = REMOVAL_REQUESTS[tenantId] || [];
    const requestIndex = requests.findIndex((req) => req.id === requestId);

    if (requestIndex === -1) {
      return NextResponse.json(
        { error: "Removal request not found" },
        { status: 404 }
      );
    }

    const removalRequest = requests[requestIndex];

    // Verify request belongs to this tenant
    if (removalRequest.tenant_id !== tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - Request belongs to different tenant" },
        { status: 403 }
      );
    }

    // Verify request is still pending
    if (removalRequest.status !== "pending") {
      return NextResponse.json(
        { error: "Request has already been processed" },
        { status: 409 }
      );
    }

    // Update request status
    removalRequest.status = action;
    removalRequest.reviewed_at = new Date().toISOString();
    removalRequest.reviewed_by_id = admin_id;
    removalRequest.reviewed_by_name = admin_name;
    removalRequest.admin_notes = admin_notes || null;
    removalRequest.updated_at = new Date().toISOString();

    // If approved, actually remove/archive the DNC entry
    if (action === "approve") {
      const entries = DNC_ENTRIES[tenantId] || [];
      const entryIndex = entries.findIndex((e) => e.id === removalRequest.entry_id);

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

      // Remove the entry (could also archive instead of delete)
      entries.splice(entryIndex, 1);
    }

    // TODO: Send notification to requesting agent about the decision
    // This would integrate with your notification service

    return NextResponse.json({
      message: `Removal request ${action}d successfully`,
      request: removalRequest,
    });
  } catch (error) {
    console.error("Removal request review error:", error);
    return NextResponse.json(
      { error: "Failed to process removal request" },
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
    const requests = REMOVAL_REQUESTS[tenantId] || [];
    const removalRequest = requests.find((req) => req.id === requestId);

    if (!removalRequest) {
      return NextResponse.json(
        { error: "Removal request not found" },
        { status: 404 }
      );
    }

    // Verify request belongs to this tenant
    if (removalRequest.tenant_id !== tenantId) {
      return NextResponse.json(
        { error: "Unauthorized - Request belongs to different tenant" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      request: removalRequest,
    });
  } catch (error) {
    console.error("Removal request fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch removal request" },
      { status: 500 }
    );
  }
}
