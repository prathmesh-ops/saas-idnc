import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const domain = hostname.split(":")[0]; // Remove port if present
  const url = request.nextUrl;

  // Domain-based routing
  // Super Admin: idnc.onpointsoft.com or localhost -> /admin routes
  // DNC Tenant: any other subdomain (*.onpointsoft.com) -> /dnc routes
  
  // Check if it's the super admin domain
  const isSuperAdminDomain = domain === "idnc.onpointsoft.com" || 
                             domain === "localhost" || 
                             domain === "127.0.0.1";
  
  // Check if it's a DNC tenant domain (any subdomain except idnc)
  const isDNCTenantDomain = domain.endsWith(".onpointsoft.com") && 
                            !domain.startsWith("idnc.");
  
  if (isSuperAdminDomain) {
    // Super admin domain
    // Allow root path "/" to work normally (landing page)
    // Only redirect if explicitly trying to access admin without full path
    
    // If trying to access /dnc routes on super admin domain, redirect to admin
    if (url.pathname.startsWith("/dnc")) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    
    // Set tenant_id for super admin
    const response = NextResponse.next();
    response.cookies.set("tenant_id", "super_admin", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    return response;
  }
  
  if (isDNCTenantDomain) {
    // DNC tenant domain (any subdomain except idnc)
    // Extract subdomain for tenant identification
    const subdomain = domain.split(".")[0];
    
    // List of DNC routes that should be rewritten
    const dncRoutes = [
      "/dashboard",
      "/login",
      "/verify",
      "/my-entries",
      "/add-entry",
      "/admin",
      "/agent"
    ];
    
    // Check if the path matches a DNC route (without /dnc prefix)
    const isDNCRoute = dncRoutes.some(route => 
      url.pathname === route || url.pathname.startsWith(route + "/")
    );
    
    // Rewrite clean URLs to /dnc/* routes
    if (url.pathname === "/" || url.pathname === "") {
      // Root path -> /dnc
      url.pathname = "/dnc";
      const response = NextResponse.rewrite(url);
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
      });
      return response;
    } else if (isDNCRoute) {
      // Rewrite /dashboard -> /dnc/dashboard, /login -> /dnc/login, etc.
      const rewritePath = `/dnc${url.pathname}`;
      url.pathname = rewritePath;
      const response = NextResponse.rewrite(url);
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
      });
      return response;
    } else if (url.pathname.startsWith("/dnc")) {
      // If someone directly accesses /dnc/*, allow it but set cookie
      const response = NextResponse.next();
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
      });
      return response;
    } else if (url.pathname.startsWith("/admin")) {
      // Block admin routes on DNC domain
      url.pathname = "/dnc";
      return NextResponse.rewrite(url);
    }
    
    // For all other routes, just set the cookie
    const response = NextResponse.next();
    response.cookies.set("tenant_id", `dnc_${subdomain}`, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    return response;
  }

  // Default behavior for other domains
  const tenantId = await resolveTenantFromDomain(domain);
  const response = NextResponse.next();
  response.cookies.set("tenant_id", tenantId, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 hours
  });
  
  return response;
}

async function resolveTenantFromDomain(domain: string): Promise<string> {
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
