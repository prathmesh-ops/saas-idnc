import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const validDNCRoutes = [
  "/dnc",
  "/dnc/dashboard",
  "/dnc/login",
  "/dnc/signup",
  "/dnc/my-entries",
  "/dnc/add-entry",
  "/dnc/admin/dashboard",
  "/dnc/agent/dashboard",
  // "/dnc/verify",
];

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
    domain.startsWith("idnc-staging.");

  /* ---------------- SUPER ADMIN ---------------- */
  if (isSuperAdminDomain) {
    /* Public routes - bypass all redirects */
    const publicRoutes = ["/verify-email", "/forgot-password"];
    if (publicRoutes.includes(url.pathname)) {
      const response = NextResponse.next();
      response.cookies.set("tenant_id", "super_admin", {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    if (url.pathname.startsWith("/dnc")) {
      return NextResponse.redirect(
        new URL("/admin/dashboard", request.url)
      );
    }

    const response = NextResponse.next();
    response.cookies.set("tenant_id", "super_admin", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    });
    return response;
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
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    /* Clean URLs → /dnc/* */
    if (isDNCRoute) {
      url.pathname = `/dnc${url.pathname}`;
      const response = NextResponse.rewrite(url);
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    /* Unknown /dnc/* → /dnc */
    if (url.pathname.startsWith("/dnc")) {
      const isValid = validDNCRoutes.some(
        route =>
          url.pathname === route ||
          url.pathname.startsWith(route + "/")
      );

      if (!isValid) {
        return NextResponse.redirect(new URL("/dnc", request.url));
      }

      const response = NextResponse.next();
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
      });
      return response;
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
      response.cookies.set("tenant_id", `dnc_${subdomain}`, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    /* Catch-all: redirect unknown routes to /dnc/login */
    url.pathname = "/dnc/login";
    const response = NextResponse.rewrite(url);
    response.cookies.set("tenant_id", `dnc_${subdomain}`, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    });
    return response;
  }

  /* ---------------- FALLBACK ---------------- */
  /* Public routes - bypass all redirects for any domain */
  const publicRoutes = ["/verify-email", "/forgot-password"];
  if (publicRoutes.includes(url.pathname)) {
    const tenantId = await resolveTenantFromDomain(domain);
    const response = NextResponse.next();
    response.cookies.set("tenant_id", tenantId, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    });
    return response;
  }

  const tenantId = await resolveTenantFromDomain(domain);
  const response = NextResponse.next();
  response.cookies.set("tenant_id", tenantId, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
  });

  return response;
}

/* ---------------- HELPERS ---------------- */
async function resolveTenantFromDomain(domain: string): Promise<string> {
  const tenantMap: Record<string, string> = {
    localhost: "tenant_default",
    "tenant1.localhost": "tenant_1",
    "tenant2.localhost": "tenant_2",
  };

  return tenantMap[domain] || "tenant_default";
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|firebase-messaging-sw.js).*)",
  ],
};
