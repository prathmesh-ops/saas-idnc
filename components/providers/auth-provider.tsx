"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PageLoader } from "@/components/ui/page-loader";
import { toast } from "react-toastify";

interface AuthProviderProps {
  children: React.ReactNode;
}

/* -------------------- ROUTES -------------------- */

const PUBLIC_ROUTES = [
  "/dnc",
  "/dnc/login",
  "/dnc/signup",
  "/dnc/forgot-password",
  "/dnc/reset-password",
];

const TERMS_ACCEPTANCE_ROUTES = ["/dnc/agent/terms-acceptance"];

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}?`)
  );

const isTermsAcceptanceRoute = (pathname: string) =>
  TERMS_ACCEPTANCE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}?`)
  );

/* -------------------- UTILS -------------------- */

const isTokenValid = (token: string): boolean => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    const payload = JSON.parse(atob(parts[1]));
    const expiry = payload.exp * 1000;
    const buffer = 30 * 1000;

    return Date.now() + buffer < expiry;
  } catch {
    return false;
  }
};

const needsTermsAcceptance = (): boolean => {
  const accepted = localStorage.getItem("user_accepted_all_terms");
  const pending = parseInt(
    localStorage.getItem("pending_terms_count") || "0",
    10
  );

  if (accepted === "true") return false;
  // If explicitly set to false, always redirect to terms acceptance
  if (accepted === "false") return true;
  // If not set or null, check if there are pending terms
  return pending > 0;
};

const clearAuthData = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  localStorage.removeItem("remember_me");
  localStorage.removeItem("user_accepted_all_terms");
  localStorage.removeItem("pending_terms_count");
  sessionStorage.removeItem("was_authenticated");
};

/* -------------------- PROVIDER -------------------- */

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  const redirectingRef = useRef(false);

  /* ---------- AUTH CHECK ---------- */

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem("access_token");
        const user = localStorage.getItem("user");

        if (!token || !user) {
          setIsAuthenticated(false);
          clearAuthData();
          return;
        }

        if (!isTokenValid(token)) {
          setIsAuthenticated(false);
          clearAuthData();
          // Only show toast if it's not a page refresh (check if we have a previous auth state)
          const wasAuthenticated = sessionStorage.getItem("was_authenticated");
          if (wasAuthenticated === "true") {
            toast.error("Your session has expired. Please login again.");
          }
          return;
        }

        setIsAuthenticated(true);
        sessionStorage.setItem("was_authenticated", "true");
      } catch {
        setIsAuthenticated(false);
        clearAuthData();
      } finally {
        setIsChecking(false);
      }
    };

    // Fast path - check immediately
    checkAuth();
  }, []);

  /* ---------- REDIRECTION LOGIC ---------- */

  useEffect(() => {
    if (isChecking || isAuthenticated === null || redirectingRef.current) return;

    /* Not logged in */
    if (!isAuthenticated && !isPublicRoute(pathname)) {
      redirectingRef.current = true;
      router.replace("/dnc/login");
      return;
    }

    /* Logged in → needs terms */
    if (
      isAuthenticated &&
      !isPublicRoute(pathname) &&
      !isTermsAcceptanceRoute(pathname) &&
      needsTermsAcceptance()
    ) {
      console.log(isAuthenticated&&
        !isPublicRoute(pathname) &&
        !isTermsAcceptanceRoute(pathname)&&
        needsTermsAcceptance(),"newww");
      redirectingRef.current = true;
       const user = localStorage.getItem("user");
      const role:any = user ? JSON.parse(user)?.role_code : null;
      console.log(role,"role");
      if(role!=="agent" || role!=="Agent"){
        router.replace("/dnc/admin/dashboard");
      return;
      }
      router.replace("/dnc/agent/terms-acceptance");
      return;
    }

    /* On terms page but already accepted → redirect to dashboard */
    else if (isAuthenticated && isTermsAcceptanceRoute(pathname)) {
      const accepted = localStorage.getItem("user_accepted_all_terms");
      const user = localStorage.getItem("user");
      
      // If user has already accepted all terms, they should not be on this page
      if (accepted === "true") {
        redirectingRef.current = true;
        try {
          const role = user ? JSON.parse(user)?.role_code : null;
          console.log(accepted,accepted === "true",role,"accepted")
          
          // This is /dnc/agent/terms-acceptance - only agents should be here
          // If admin somehow gets here, redirect them to admin dashboard
          if (role === "agent" || role === "Agent") {
            router.replace("/dnc/agent/dashboard");
          } else {
            // Admin should not be on agent terms page - redirect to admin dashboard
            router.replace("/dnc/admin/dashboard");
          }
        } catch {
          router.replace("/dnc/admin/dashboard");
        }
        return;
      }
      
      // If user is not agent but trying to access agent terms page, redirect them
      try {
        const role = user ? JSON.parse(user)?.role_code : null;
        if (role !== "agent" && role !== "Agent") {
          redirectingRef.current = true;
          router.replace("/dnc/admin/dashboard");
          return;
        }
      } catch {
        redirectingRef.current = true;
        router.replace("/dnc/login");
        return;
      }
    }

    /* On login while authenticated */
    if (isAuthenticated && pathname === "/dnc/login") {
      const user = localStorage.getItem("user");

      try {
        const role = user ? JSON.parse(user)?.role_code : null;

        redirectingRef.current = true;

        if (needsTermsAcceptance()) {
          console.log("needsTermsAcceptance")
          router.replace("/dnc/agent/terms-acceptance");
        } else if (role === "agent" || role === "Agent") {
          router.replace("/dnc/agent/dashboard");
        } else {
          router.replace("/dnc/admin/dashboard");
        }
      } catch {
        router.replace("/dnc/admin/dashboard");
      }
    }
  }, [isAuthenticated, isChecking, pathname, router]);

  /* ---------- VISIBILITY TOKEN CHECK ---------- */

  useEffect(() => {
    if (isPublicRoute(pathname)) return;

    const onVisibilityChange = () => {
      if (document.hidden) return;

      const token = localStorage.getItem("access_token");
      if (!token || !isTokenValid(token)) {
        setIsAuthenticated(false);
        clearAuthData();
        router.replace("/dnc/login");
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [pathname, router]);

  /* ---------- RENDER GUARDS ---------- */

  // if (isChecking) {
  //   return <PageLoader message="Verifying authentication..." />;
  // }

  if (!isAuthenticated && !isPublicRoute(pathname)) {
    return <PageLoader message="Redirecting to login..." />;
  }

  return <>{children}</>;
}
