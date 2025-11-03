import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock agents database
const AGENTS: Record<string, any[]> = {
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
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    // Get agents for this tenant
    let agents = AGENTS[tenantId] || [];

    // Filter by status
    if (status) {
      agents = agents.filter((agent) => agent.status === status);
    }

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      agents = agents.filter(
        (agent) =>
          agent.name?.toLowerCase().includes(searchLower) ||
          agent.email?.toLowerCase().includes(searchLower) ||
          agent.agent_id?.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({
      agents,
      total: agents.length,
      tenant_id: tenantId,
    });
  } catch (error) {
    console.error("Agents fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch agents" },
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
    const { name, email, agent_id, role } = body;

    // Validate required fields
    if (!name || !email || !agent_id) {
      return NextResponse.json(
        { error: "Missing required fields: name, email, agent_id" },
        { status: 400 }
      );
    }

    // Create new agent
    const newAgent = {
      id: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tenant_id: tenantId,
      agent_id,
      name,
      email,
      role: role || "agent",
      status: "active",
      compliance_accepted: false,
      last_login: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Add to database
    if (!AGENTS[tenantId]) {
      AGENTS[tenantId] = [];
    }
    AGENTS[tenantId].push(newAgent);

    return NextResponse.json(
      {
        message: "Agent created successfully",
        agent: newAgent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Agent creation error:", error);
    return NextResponse.json(
      { error: "Failed to create agent" },
      { status: 500 }
    );
  }
}
