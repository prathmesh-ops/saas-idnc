import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock tenant database - replace with actual database in production
const TENANT_DATABASE: Record<string, any> = {
  tenant_default: {
    tenant_id: "tenant_default",
    name: "West USA IDNC",
    domain: "localhost",
    logo: "/logos/default.svg",
    theme: {
      primary: "#1e40af",
      secondary: "#4f46e5",
      accent: "#10b981",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    metadata: {
      title: "West USA IDNC - Internal Do Not Call Registry",
      description: "TCPA Compliant DNC Management System",
      favicon: "/favicon.ico",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1460, // 4 years
    },
  },
  dnc_westusadnc: {
    tenant_id: "dnc_westusadnc",
    name: "WestUSA DNC Shield",
    domain: "westusadnc.com",
    logo: "/logo.png",
    theme: {
      primary: "#1F56A3",
      secondary: "#192B42",
      accent: "#FFC20E",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    metadata: {
      title: "WestUSA DNC Shield - Do Not Call Compliance Management",
      description: "WestUSA's comprehensive DNC management and compliance solution.",
      favicon: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1460, // 4 years
    },
  },
  dnc_westusa: {
    tenant_id: "dnc_westusa",
    name: "WestUSA DNC Shield",
    domain: "westusa.onpointsoft.com",
    logo: "/logo.png",
    theme: {
      primary: "#1F56A3",
      secondary: "#192B42",
      accent: "#FFC20E",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    metadata: {
      title: "WestUSA DNC Shield - Do Not Call Compliance Management",
      description: "WestUSA's comprehensive DNC management and compliance solution.",
      favicon: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1460,
    },
  },
  dnc_dev: {
    tenant_id: "dnc_dev",
    name: "West USA IDNC (Dev)",
    domain: "localhost",
    logo: "/logo.png",
    theme: {
      primary: "#1F56A3",
      secondary: "#192B42",
      accent: "#FFC20E",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    metadata: {
      title: "WestUSA DNC - Development",
      description: "TCPA Compliant DNC Management System",
      favicon: "/favicon.ico",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1460,
    },
  },
  dnc_staging: {
    tenant_id: "dnc_staging",
    name: "WestUSA DNC Shield (Staging)",
    domain: "idnc-staging.westusadnc.com",
    logo: "/logo.png",
    theme: {
      primary: "#1F56A3",
      secondary: "#192B42",
      accent: "#FFC20E",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f1f5f9",
      border: "#e2e8f0",
    },
    metadata: {
      title: "WestUSA DNC Shield - Staging",
      description: "WestUSA's comprehensive DNC management and compliance solution.",
      favicon: "https://westusa.com/wp-content/uploads/2022/03/cropped-favicon_westusa-32x32.jpg",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1460,
    },
  },
  tenant_1: {
    tenant_id: "tenant_1",
    name: "Acme Corporation",
    domain: "tenant1.localhost",
    logo: "/logos/acme.svg",
    theme: {
      primary: "#ef4444",
      secondary: "#f97316",
      accent: "#fbbf24",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#fef2f2",
      border: "#fee2e2",
    },
    metadata: {
      title: "Acme Corporation - DNC Registry",
      description: "Acme Corporation Internal DNC Management",
      favicon: "/favicons/acme.ico",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: true,
      retention_days: 1825, // 5 years
    },
  },
  tenant_2: {
    tenant_id: "tenant_2",
    name: "TechStart Inc",
    domain: "tenant2.localhost",
    logo: "/logos/techstart.svg",
    theme: {
      primary: "#10b981",
      secondary: "#14b8a6",
      accent: "#06b6d4",
      background: "#ffffff",
      foreground: "#0f172a",
      muted: "#f0fdf4",
      border: "#d1fae5",
    },
    metadata: {
      title: "TechStart Inc - DNC Registry",
      description: "TechStart Internal DNC Management",
      favicon: "/favicons/techstart.ico",
    },
    dnc_config: {
      enable_national_dnc_check: true,
      enable_internal_dnc: true,
      auto_compliance_check: false,
      retention_days: 1460, // 4 years
    },
  },
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const domain = searchParams.get("domain");
  const tenantId = searchParams.get("tenant_id");

  try {
    let tenant;

    if (tenantId) {
      // Resolve by tenant_id
      tenant = TENANT_DATABASE[tenantId];
    } else if (domain) {
      // Resolve by domain
      tenant = Object.values(TENANT_DATABASE).find((t) => t.domain === domain);
    }

    if (!tenant) {
      // Fallback to default tenant
      tenant = TENANT_DATABASE.tenant_default;
    }

    // In production, you would:
    // 1. Query your database for tenant data
    // 2. Validate tenant is active
    // 3. Check subscription status
    // 4. Apply any tenant-specific security rules

    return NextResponse.json(tenant, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("Tenant resolution error:", error);
    return NextResponse.json(
      { error: "Failed to resolve tenant" },
      { status: 500 }
    );
  }
}
