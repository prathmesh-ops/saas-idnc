import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import notificationService from "@/services/notificationService";

// Mock deactivation requests database - replace with actual database in production
const DEACTIVATION_REQUESTS: Record<string, any[]> = {
  tenant_default: [],
  tenant_1: [],
  tenant_2: [],
};

// Mock DNC entries database for reference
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
    const status = searchParams.get("status"); // pending, approved, rejected
    const search = searchParams.get("search");

    // Get requests for this tenant
    let requests = DEACTIVATION_REQUESTS[tenantId] || [];

    // Filter by status if specified
    if (status) {
      requests = requests.filter((request) => request.status === status);
    }

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      requests = requests.filter(
        (request) =>
          request.entry_phone_number.includes(search) ||
          request.entry_first_name?.toLowerCase().includes(searchLower) ||
          request.entry_last_name?.toLowerCase().includes(searchLower) ||
          request.requested_by_name?.toLowerCase().includes(searchLower)
      );
    }

    // Sort by created_at descending
    requests.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({
      requests,
      total: requests.length,
      tenant_id: tenantId,
    });
  } catch (error) {
    console.error("Deactivation requests fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch deactivation requests" },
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
      entry_id,
      entry_phone_number,
      entry_first_name,
      entry_last_name,
      requested_by_id,
      requested_by_name,
      requested_by_email,
      agent_notes,
      proof_files,
    } = body;

    // Validate required fields
    if (!entry_id || !entry_phone_number || !requested_by_id || !requested_by_name) {
      return NextResponse.json(
        { error: "Missing required fields: entry_id, entry_phone_number, requested_by_id, requested_by_name" },
        { status: 400 }
      );
    }

    // Verify the entry exists and belongs to this tenant
    const entries = DNC_ENTRIES[tenantId] || [];
    const entry = entries.find((e) => e.id === entry_id && e.tenant_id === tenantId);

    if (!entry) {
      return NextResponse.json(
        { error: "Entry not found or does not belong to this tenant" },
        { status: 404 }
      );
    }

    // Check if there's already a pending request for this entry
    const existingRequests = DEACTIVATION_REQUESTS[tenantId] || [];
    const existingPendingRequest = existingRequests.find(
      (req) => req.entry_id === entry_id && req.status === "pending"
    );

    if (existingPendingRequest) {
      return NextResponse.json(
        { error: "A deactivation request for this entry is already pending review" },
        { status: 409 }
      );
    }

    // Create new deactivation request
    const newRequest = {
      id: `deactivation_req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tenant_id: tenantId,
      entry_id,
      entry_phone_number,
      entry_first_name: entry_first_name || "",
      entry_last_name: entry_last_name || "",
      requested_by_id,
      requested_by_name,
      requested_by_email: requested_by_email || "",
      agent_notes: agent_notes || "",
      proof_files: proof_files || [],
      status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      reviewed_at: null,
      reviewed_by_id: null,
      reviewed_by_name: null,
      admin_notes: null,
    };

    // Add to database
    if (!DEACTIVATION_REQUESTS[tenantId]) {
      DEACTIVATION_REQUESTS[tenantId] = [];
    }
    DEACTIVATION_REQUESTS[tenantId].push(newRequest);

    // Send notification to admins
    try {
      await notificationService.sendDeactivationRequestNotification(newRequest);
    } catch (notificationError) {
      console.error("Failed to send notification:", notificationError);
      // Don't fail the request if notification fails, but log it
    }

    return NextResponse.json(
      {
        message: "Deactivation request submitted successfully",
        request: newRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Deactivation request creation error:", error);
    return NextResponse.json(
      { error: "Failed to create deactivation request" },
      { status: 500 }
    );
  }
}
