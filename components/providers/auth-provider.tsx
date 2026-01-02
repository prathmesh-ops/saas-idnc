"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PageLoader } from "@/components/ui/page-loader";
import { toast } from "react-toastify";
import { getApiEndpoint } from "@/lib/config";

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

const refreshAccessToken = async (): Promise<boolean> => {
  try {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      return false;
    }

    const response = await fetch(getApiEndpoint("/api/v1/auth/refresh"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      "Authorization": `Bearer ${refreshToken}`
      },
      body: JSON.stringify({ refresh_token: refreshToken })
    });

    if (!response.ok) {
      throw new Error("Session expired");
    }

    const data = await response.json();
    
    // Update tokens in localStorage
    localStorage.setItem("access_token", data.access_token);
    if (data.refresh_token) {
      localStorage.setItem("refresh_token", data.refresh_token);
    }

    return true;
  } catch (error) {
    console.error("Token refresh failed:", error);
    return false;
  }
};

/* -------------------- PROVIDER -------------------- */

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [authTrigger, setAuthTrigger] = useState(0);

  const redirectingRef = useRef(false);
  const intendedUrlRef = useRef<string | null>(null);

// Reset redirectingRef after a delay to prevent getting stuck
const resetRedirectingRef = () => {
  setTimeout(() => {
    redirectingRef.current = false;
  }, 1000);
};

  // Expose auth trigger function globally for login success
  useEffect(() => {
    (window as any).triggerAuthCheck = () => {
      setIsChecking(true); // Set checking state while re-authenticating
      setAuthTrigger(prev => prev + 1);
    };
    
    // Store intended URL when user navigates to a protected route
    if (!isPublicRoute(pathname) && pathname !== "/dnc/login") {
      intendedUrlRef.current = pathname;
    }
    
    return () => {
      delete (window as any).triggerAuthCheck;
    };
  }, [pathname]);

  /* ---------- AUTH CHECK ---------- */

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if compliance popup is showing - don't clear auth data if it is
        const isCompliancePopupShowing = localStorage.getItem('compliance_popup_showing') === 'true';
        if (isCompliancePopupShowing) {
          console.log('Compliance popup is showing - skipping auth check');
          setIsAuthenticated(true); // Keep user authenticated
          setIsChecking(false);
          return;
        }

        const token = localStorage.getItem("access_token");
        const user = localStorage.getItem("user");

        if (!token || !user) {
          console.log('No token or user - clearing auth data');
          setIsAuthenticated(false);
          // Clear compliance popup flag when user is not authenticated
          localStorage.removeItem('compliance_popup_showing');
          clearAuthData();
          return;
        }

        if (!isTokenValid(token)) {
          console.log('Token invalid - attempting refresh');
          // Try to refresh the token
          const refreshSuccess = await refreshAccessToken();
          if (refreshSuccess) {
            // Token refreshed successfully, re-check
            const newToken = localStorage.getItem("access_token");
            if (newToken && isTokenValid(newToken)) {
              setIsAuthenticated(true);
              sessionStorage.setItem("was_authenticated", "true");
            } else {
              console.log('Refresh failed - clearing auth data');
              setIsAuthenticated(false);
              clearAuthData();
            }
          } else {
            // Refresh failed, session expired
            console.log('Refresh failed - clearing auth data');
            setIsAuthenticated(false);
            clearAuthData();
            const wasAuthenticated = sessionStorage.getItem("was_authenticated");
            if (wasAuthenticated === "true") {
              toast.error("Your session has expired. Please login again.");
            }
            return;
          }
        } else {
          console.log('Token valid - setting authenticated');
          setIsAuthenticated(true);
          sessionStorage.setItem("was_authenticated", "true");
        }
      } catch (error) {
        console.log('checkAuth error:', error);
        setIsAuthenticated(false);
        clearAuthData();
      } finally {
        setIsChecking(false);
      }
    };

    // Fast path - check immediately
    checkAuth();
  }, [authTrigger]);

  /* ---------- REDIRECTION LOGIC ---------- */

  useEffect(() => {
    console.log("Auth provider redirect check:", { 
      isChecking, 
      isAuthenticated, 
      pathname, 
      isPublicRoute: isPublicRoute(pathname),
      isTermsAcceptanceRoute: isTermsAcceptanceRoute(pathname),
      needsTerms: needsTermsAcceptance(),
      redirectingRef: redirectingRef.current
    });

    // Immediate check for agent dashboard terms acceptance - bypass redirectingRef
    if (
      isAuthenticated &&
      !isChecking &&
      pathname === "/dnc/agent/dashboard" &&
      needsTermsAcceptance()
    ) {
      const user = localStorage.getItem("user");
      const role:any = user ? JSON.parse(user)?.role_code : null;
      console.log("IMMEDIATE AGENT TERMS CHECK:", { role, userAcceptedAllTerms: localStorage.getItem("user_accepted_all_terms") });
      
      if(role==="agent" || role==="Agent"){
        console.log("IMMEDIATE REDIRECT TO TERMS ACCEPTANCE");
        window.location.href = "/dnc/agent/terms-acceptance";
        return;
      }
    }

    if (isChecking || isAuthenticated === null || redirectingRef.current) return;

    /* Not logged in */
    if (!isAuthenticated && !isPublicRoute(pathname)) {
      redirectingRef.current = true;
      router.replace("/dnc");
      return;
    }

    /* Logged in → needs terms */
    if (
      isAuthenticated &&
      !isPublicRoute(pathname) &&
      !isTermsAcceptanceRoute(pathname) &&
      needsTermsAcceptance()
    ) {
      redirectingRef.current = true;
       const user = localStorage.getItem("user");
      const role:any = user ? JSON.parse(user)?.role_code : null;
      const accepted = localStorage.getItem("user_accepted_all_terms");
      const pending = localStorage.getItem("pending_terms_count");
      console.log("Redirecting to terms acceptance:", { role, accepted, pending, needsTerms: needsTermsAcceptance() });
      if(role==="agent" || role==="Agent"){
        router.replace("/dnc/agent/terms-acceptance");
      return;
      }
      router.replace("/dnc/admin/dashboard");
      return;
    }

    /* User is authenticated and on a valid protected route - stay there */
    if (
      isAuthenticated &&
      !isPublicRoute(pathname) &&
      !isTermsAcceptanceRoute(pathname) &&
      !needsTermsAcceptance() &&
      pathname !== "/dnc/login"
    ) {
      // User is authenticated and on a valid protected route, don't redirect
      console.log("User is authenticated on protected route, staying:", pathname);
      return;
    }

    /* Agent on dashboard but needs terms acceptance */
    if (
      isAuthenticated &&
      pathname === "/dnc/agent/dashboard" &&
      needsTermsAcceptance()
    ) {
      console.log("AGENT DASHBOARD TERMS CHECK:", {
        isAuthenticated,
        pathname,
        needsTerms: needsTermsAcceptance(),
        redirectingRef: redirectingRef.current,
        userAcceptedAllTerms: localStorage.getItem("user_accepted_all_terms"),
        pendingTerms: localStorage.getItem("pending_terms_count")
      });
      
      if (!redirectingRef.current) {
        redirectingRef.current = true;
        const user = localStorage.getItem("user");
        const role:any = user ? JSON.parse(user)?.role_code : null;
        console.log("Agent on dashboard but needs terms - redirecting:", { role });
        if(role==="agent" || role==="Agent"){
          console.log("EXECUTING redirect to terms acceptance");
          router.replace("/dnc/agent/terms-acceptance");
          resetRedirectingRef();
        }
        return;
      } else {
        console.log("REDIRECT BLOCKED - redirectingRef is true");
      }
    }

    /* On terms page but already accepted → redirect to intended URL or dashboard */
    else if (isAuthenticated && isTermsAcceptanceRoute(pathname)) {
      const accepted = localStorage.getItem("user_accepted_all_terms");
      const user = localStorage.getItem("user");
      
      // If user has already accepted all terms, they should not be on this page
      if (accepted === "true") {
        redirectingRef.current = true;
        try {
          const role = user ? JSON.parse(user)?.role_code : null;
          console.log(accepted,accepted === "true",role,"accepted")
          
          // Check if there's an intended URL to redirect to
          const intendedUrl = intendedUrlRef.current;
          
          if (intendedUrl && intendedUrl !== "/dnc/login" && !isTermsAcceptanceRoute(intendedUrl)) {
            // Redirect to intended URL
            console.log("Redirecting to intended URL from terms:", intendedUrl);
            router.replace(intendedUrl);
            intendedUrlRef.current = null; // Clear after use
          } else if (role === "agent" || role === "Agent") {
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

        // Check if there's an intended URL to redirect to
        const intendedUrl = intendedUrlRef.current;
        
        if (needsTermsAcceptance()) {
          console.log("needsTermsAcceptance")
          if(role === "agent" || role === "Agent") {
            router.replace("/dnc/agent/terms-acceptance");
          } else {
            router.replace("/dnc/admin/dashboard");
          }
        } else if (intendedUrl && intendedUrl !== "/dnc/login") {
          // Redirect to intended URL
          console.log("Redirecting to intended URL:", intendedUrl);
          router.replace(intendedUrl);
          intendedUrlRef.current = null; // Clear after use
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
    // Don't run auth checks on login page
    if (isPublicRoute(pathname)) return;

    const onVisibilityChange = async () => {
      if (document.hidden) return;

      // Check if compliance popup is showing - don't redirect if it is
      const isCompliancePopupShowing = localStorage.getItem('compliance_popup_showing') === 'true';
      if (isCompliancePopupShowing) {
        console.log('Compliance popup is showing - skipping auth redirect');
        return;
      }

      const token = localStorage.getItem("access_token");
      console.log('visibility change debug:', { 
        hasToken: !!token, 
        tokenValid: token ? isTokenValid(token) : 'no token',
        compliancePopup: isCompliancePopupShowing 
      });
      
      if (!token || !isTokenValid(token)) {
        console.log('Visibility change: token invalid - attempting refresh');
        // Try to refresh token first
        const refreshSuccess = await refreshAccessToken();
        if (refreshSuccess) {
          const newToken = localStorage.getItem("access_token");
          if (!newToken || !isTokenValid(newToken)) {
            console.log('Visibility change: refresh failed - clearing auth and redirecting');
            setIsAuthenticated(false);
            // Clear compliance popup flag when authentication fails
            localStorage.removeItem('compliance_popup_showing');
            clearAuthData();
            router.replace("/dnc/login");
          }
        } else {
          // Refresh failed, clear auth and redirect to login
          console.log('Visibility change: refresh failed - clearing auth and redirecting');
          setIsAuthenticated(false);
          // Clear compliance popup flag when authentication fails
          localStorage.removeItem('compliance_popup_showing');
          clearAuthData();
          router.replace("/dnc/login");
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [pathname, router]);

  /* ---------- RENDER GUARDS ---------- */

  if (isChecking) {
    return <PageLoader message="Verifying authentication..." />;
  }

  if (!isAuthenticated && !isPublicRoute(pathname)) {
    return <PageLoader message="Redirecting to login..." />;
  }

  return <>{children}</>;
}
