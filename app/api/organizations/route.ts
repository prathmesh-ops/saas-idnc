import { NextRequest, NextResponse } from "next/server";
import { Organization, WizardFormData } from "@/lib/types/organization";

// In production, this would interact with a database
// For now, we'll use in-memory storage (resets on server restart)
let organizations: Organization[] = [];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenant_id = searchParams.get("tenant_id");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    if (!tenant_id) {
      return NextResponse.json(
        { error: "tenant_id is required" },
        { status: 400 }
      );
    }

    // Filter organizations by tenant
    let filtered = organizations.filter((org) => org.tenant_id === tenant_id);

    // Apply status filter
    if (status && status !== "all") {
      filtered = filtered.filter((org) => org.status === status);
    }

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (org) =>
          org.name.toLowerCase().includes(searchLower) ||
          org.slug.toLowerCase().includes(searchLower) ||
          org.admin.email.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({ organizations: filtered }, { status: 200 });
  } catch (error) {
    console.error("Error fetching organizations:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { formData, tenant_id } = body as {
      formData: WizardFormData;
      tenant_id: string;
    };

    if (!tenant_id) {
      return NextResponse.json(
        { error: "tenant_id is required" },
        { status: 400 }
      );
    }

    // Generate organization ID
    const orgId = `org_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create organization from wizard data
    const newOrganization: Organization = {
      id: orgId,
      name: formData.step1.name,
      slug: formData.step1.slug,
      description: formData.step1.description,
      status: "provisioning",
      admin: {
        name: formData.step2.adminName,
        email: formData.step2.adminEmail,
        phone: formData.step2.adminPhone,
        status: formData.step2.sendInvite ? "pending" : "active",
      },
      tenant: {
        subdomain: `${formData.step1.slug}.idnc.app`,
        sslStatus: "pending",
      },
      branding: {
        logo: typeof formData.step3.logo === 'object' && formData.step3.logo !== null ? formData.step3.logo : undefined,
        favicon: typeof formData.step3.favicon === 'object' && formData.step3.favicon !== null ? formData.step3.favicon : undefined,
        primaryColor: formData.step3.primaryColor,
        secondaryColor: formData.step3.secondaryColor,
        metaTitle: formData.step3.metaTitle,
        metaDescription: formData.step3.metaDescription,
        metaKeywords: formData.step3.metaKeywords,
        ogImage: typeof formData.step3.ogImage === 'object' && formData.step3.ogImage !== null ? formData.step3.ogImage : undefined,
      },
      stats: {
        totalAgents: 0,
        activeAgents: 0,
        pendingInvites: formData.step2.sendInvite ? 1 : 0,
        storageUsed: 0,
        storageQuota: 10,
      },
      provisioning: {
        status: "in-progress",
        steps: {
          infrastructure: false,
          database: false,
          ssl: false,
          templates: false,
        },
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tenant_id,
    };

    // Add to in-memory storage
    organizations.push(newOrganization);

    // Simulate provisioning process (in production, this would be async)
    setTimeout(() => {
      const org = organizations.find((o) => o.id === orgId);
      if (org) {
        org.status = "active";
        org.provisioning.status = "complete";
        org.provisioning.steps = {
          infrastructure: true,
          database: true,
          ssl: true,
          templates: true,
        };
        org.tenant.sslStatus = "active";
      }
    }, 5000);

    return NextResponse.json(
      {
        organization: newOrganization,
        message: "Organization created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating organization:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Initialize with mock data on first load
// Note: This function is not exported as Next.js API routes should only export HTTP handlers
function initializeMockData(mockOrgs: Organization[]) {
  if (organizations.length === 0) {
    organizations = [...mockOrgs];
  }
}

// Auto-initialize if needed
if (organizations.length === 0) {
  // You can call initializeMockData here if you have default data
}
