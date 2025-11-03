import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const domain = hostname.split(":")[0]; // Remove port if present

  // Check if tenant_id cookie already exists
  const existingTenantId = request.cookies.get("tenant_id")?.value;

  // If no tenant cookie or domain changed, resolve tenant
  if (!existingTenantId) {
    // In production, you would call your backend API here
    // For now, we'll use a simple domain-to-tenant mapping
    // Example: tenant1.yourdomain.com -> tenant_1
    
    const tenantId = await resolveTenantFromDomain(domain);
    
    const response = NextResponse.next();
    
    // Set tenant_id cookie for server components to read
    response.cookies.set("tenant_id", tenantId, {
      httpOnly: false, // Allow client-side access for TenantContext
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    
    return response;
  }

  return NextResponse.next();
}

async function resolveTenantFromDomain(domain: string): Promise<string> {
  // In production, call your backend API:
  // const response = await fetch(`${process.env.API_URL}/api/tenant/resolve?domain=${domain}`);
  // const data = await response.json();
  // return data.tenant_id;
  
  // For development/demo purposes, map domains to tenant IDs
  const tenantMap: Record<string, string> = {
    "localhost": "tenant_default",
    "tenant1.localhost": "tenant_1",
    "tenant2.localhost": "tenant_2",
  };
  
  return tenantMap[domain] || "tenant_default";
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
