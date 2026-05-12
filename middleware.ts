import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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
        maxAge: 60 * 60 * 24,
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
    let subdomain: string;
    if (domain === "localhost" || domain.startsWith("localhost:")) {
      subdomain = "dev";
    } else if (domain === "westusa" || domain.startsWith("westusa.")) {
      subdomain = "westusa";
    } else if (domain === "idnc-staging.westusadnc.com" || domain.startsWith("idnc-staging.")) {
      subdomain = "staging";
    } else if (domain === "westusadnc.com" || domain.endsWith(".westusadnc.com")) {
      subdomain = "westusadnc";
    } else {
      subdomain = domain.split(".")[0];
    }
    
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
      return setTenantCookie(response, `dnc_${subdomain}`);
    }

    /* Clean URLs → /dnc/* */
    if (isDNCRoute) {
      url.pathname = `/dnc${url.pathname}`;
      const response = NextResponse.rewrite(url);
      return setTenantCookie(response, `dnc_${subdomain}`);
    }

    /* All /dnc/* routes - allow them through */
    if (url.pathname.startsWith("/dnc")) {
      const response = NextResponse.next();
      return setTenantCookie(response, `dnc_${subdomain}`);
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
      return setTenantCookie(response, `dnc_${subdomain}`);
    }

    /* Catch-all: redirect unknown routes to /dnc/login */
    url.pathname = "/dnc/login";
    const response = NextResponse.rewrite(url);
    return setTenantCookie(response, `dnc_${subdomain}`);
  }

  /* ---------------- FALLBACK ---------------- */
  /* Public routes - bypass all redirects for any domain */
  const publicRoutes = ["/verify-email", "/forgot-password"];
  if (publicRoutes.includes(url.pathname)) {
    const tenantId = await resolveTenantFromDomain(domain);
    const response = NextResponse.next();
    return setTenantCookie(response, tenantId);
  }

  const tenantId = await resolveTenantFromDomain(domain);
  const response = NextResponse.next();
  return setTenantCookie(response, tenantId);
}

/* ---------------- HELPERS ---------------- */

// Simple in-memory cache for tenant resolution
// In production, consider using Redis or a distributed cache
const tenantCache = new Map<string, { tenantId: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function resolveTenantFromDomain(domain: string): Promise<string> {
  // Check cache first
  const cached = tenantCache.get(domain);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.tenantId;
  }

  // Resolve tenant (static map for now, could be API call in production)
  const tenantMap: Record<string, string> = {
    localhost: "tenant_default",
    "tenant1.localhost": "tenant_1",
    "tenant2.localhost": "tenant_2",
  };

  const tenantId = tenantMap[domain] || "tenant_default";

  // Cache the result
  tenantCache.set(domain, { tenantId, timestamp: Date.now() });

  return tenantId;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|firebase-messaging-sw.js).*)",
  ],
};
