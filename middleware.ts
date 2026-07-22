import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Pre-computed tenant mapping for instant resolution
const TENANT_MAP: Record<string, string> = {
  "idnc.onpointsoft.com": "super_admin",
  "localhost": "dnc_dev",
  "westusa": "dnc_westusa",
  "westusa.onpointsoft.com": "dnc_westusa",
  "idnc-staging.westusadnc.com": "dnc_staging",
  "westusadnc.com": "dnc_westusadnc",
};

function getTenantId(domain: string): string {
  // Check pre-computed map first
  if (TENANT_MAP[domain]) {
    return TENANT_MAP[domain];
  }
  
  // Fallback to subdomain extraction
  if (domain === "localhost" || domain.startsWith("localhost:")) {
    return "dnc_dev";
  }
  
  const subdomain = domain.split(".")[0];
  return `dnc_${subdomain}`;
}

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const domain = hostname.split(":")[0]; // remove port
  const url = request.nextUrl;

  const isSuperAdminDomain = domain === "idnc.onpointsoft.com";

  const isDNCTenantDomain =
    (domain.endsWith(".onpointsoft.com") && !domain.startsWith("idnc.")) ||
    domain === "localhost" ||
    domain.startsWith("localhost:") ||
    domain === "westusa" ||
    domain.startsWith("westusa.") ||
    domain === "idnc-staging.westusadnc.com" ||
    domain.startsWith("idnc-staging.") ||
    domain === "westusadnc.com" ||
    domain.endsWith(".westusadnc.com");

  // Helper to set cookie only if not already set or changed
  const setTenantCookie = (response: NextResponse, tenantId: string) => {
    const existingCookie = request.cookies.get("tenant_id")?.value;
    if (existingCookie !== tenantId) {
      response.cookies.set("tenant_id", tenantId, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days for better performance
      });
    }
    return response;
  };

  /* ---------------- SUPER ADMIN ---------------- */
  if (isSuperAdminDomain) {
    /* Public routes - bypass all redirects */
    const publicRoutes = ["/verify-email", "/forgot-password"];
    if (publicRoutes.includes(url.pathname)) {
      const response = NextResponse.next();
      return setTenantCookie(response, "super_admin");
    }

    if (url.pathname.startsWith("/dnc")) {
      return NextResponse.redirect(
        new URL("/admin/dashboard", request.url)
      );
    }

    const response = NextResponse.next();
    return setTenantCookie(response, "super_admin");
  }

  /* ---------------- DNC TENANT ---------------- */
  if (isDNCTenantDomain) {
    const tenantId = getTenantId(domain);
    
    const accessToken = request.cookies.get("access_token")?.value;
    const isAuthenticated = !!accessToken;

    const dncRoutes = [
      "/dashboard",
      "/login",
      "/signup",
      "/my-entries",
      "/add-entry",
      "/admin",
      "/agent",
    ];

    const isDNCRoute = dncRoutes.some(
      route =>
        url.pathname === route ||
        url.pathname.startsWith(route + "/")
    );

    /* /dnc */
    if (url.pathname === "/dnc") {
      // Always redirect to login as default landing page
      return NextResponse.redirect(
        new URL("/dnc/login", request.url)
      );
    }

    /* Root → /dnc/login */
    if (url.pathname === "/" || url.pathname === "") {
      url.pathname = "/dnc/login";
      const response = NextResponse.rewrite(url);
      return setTenantCookie(response, tenantId);
    }

    /* Clean URLs → /dnc/* */
    if (isDNCRoute) {
      url.pathname = `/dnc${url.pathname}`;
      const response = NextResponse.rewrite(url);
      return setTenantCookie(response, tenantId);
    }

    /* All /dnc/* routes - allow them through */
    if (url.pathname.startsWith("/dnc")) {
      const response = NextResponse.next();
      return setTenantCookie(response, tenantId);
    }

    /* Block admin */
    if (url.pathname.startsWith("/admin")) {
      url.pathname = "/dnc";
      return NextResponse.rewrite(url);
    }

    /* Public routes - bypass all redirects */
    const publicRoutes = ["/verify-email", "/forgot-password"];
    if (publicRoutes.includes(url.pathname)) {
      const response = NextResponse.next();
      return setTenantCookie(response, tenantId);
    }

    /* Catch-all: redirect unknown routes to /dnc/login */
    url.pathname = "/dnc/login";
    const response = NextResponse.rewrite(url);
    return setTenantCookie(response, tenantId);
  }

  /* ---------------- FALLBACK ---------------- */
  /* Public routes - bypass all redirects for any domain */
  const publicRoutes = ["/verify-email", "/forgot-password"];
  if (publicRoutes.includes(url.pathname)) {
    const tenantId = getTenantId(domain);
    const response = NextResponse.next();
    return setTenantCookie(response, tenantId);
  }

  const tenantId = getTenantId(domain);
  const response = NextResponse.next();
  return setTenantCookie(response, tenantId);
}

export const config = {
  matcher: [
    // Match all routes except API routes, static files, and Next.js internals
    "/((?!api|_next/static|_next/image|favicon.ico|firebase-messaging-sw.js).*)",
  ],
};
