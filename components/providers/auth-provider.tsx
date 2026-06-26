"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PageLoader } from "@/components/ui/page-loader";
import { toast } from "react-toastify";
import api from "@/services/api";
import { PermissionProvider } from "@/contexts/PermissionContext";
import { hasRoutePermission, getDefaultRouteForUser, getFallbackRoute } from "@/utils/agentRoutePermissions";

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
  "/dnc/agent/terms-acceptance"
];

const TERMS_ACCEPTANCE_ROUTES = ["/dnc/agent/terms-acceptance"];

const CHANGE_PASSWORD_ROUTE = "/dnc/change-password";

const isChangePasswordRoute = (pathname: string) =>
  pathname === CHANGE_PASSWORD_ROUTE || pathname.startsWith(`${CHANGE_PASSWORD_ROUTE}?`);

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}?`)
  );

const isTermsAcceptanceRoute = (pathname: string) =>
  TERMS_ACCEPTANCE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}?`)
  );

/* -------------------- UTILS -------------------- */

// Save the current URL before authentication redirect
const saveCurrentUrl = (pathname: string) => {
  if (!isPublicRoute(pathname) && !isTermsAcceptanceRoute(pathname)) {
    sessionStorage.setItem('intended_url', pathname);
  }
};

// Get the saved URL or return null
const getSavedUrl = (): string | null => {
  return sessionStorage.getItem('intended_url');
};

// Clear the saved URL
const clearSavedUrl = () => {
  sessionStorage.removeItem('intended_url');
};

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
  // Check role first - ONLY AGENTS need terms acceptance
  const userStr = localStorage.getItem("user");
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      const role = user.role_code || user.role_name;
      // If not an agent, they never need terms acceptance
      if (role !== "agent" && role !== "Agent") {
        return false;
      }
    } catch (e) {
      console.error("Error parsing user for compliance check:", e);
    }
  }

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

const needsPasswordReset = (): boolean => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return false;

  try {
    const user = JSON.parse(userStr);
    return user.reset_password_required === true;
  } catch {
    return false;
  }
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

    const data = await api.post<any>("/auth/refresh", { refresh_token: refreshToken });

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
          setIsAuthenticated(true); // Keep user authenticated
          setIsChecking(false);
          return;
        }

        const token = localStorage.getItem("access_token");
        const user = localStorage.getItem("user");

        if (!token || !user) {
          setIsAuthenticated(false);
          localStorage.removeItem('compliance_popup_showing');
          clearAuthData();
          return;
        }

        if (!isTokenValid(token)) {
          // Try to refresh the token
          const refreshSuccess = await refreshAccessToken();
          if (refreshSuccess) {
            // Token refreshed successfully, re-check
            const newToken = localStorage.getItem("access_token");
            if (newToken && isTokenValid(newToken)) {
              setIsAuthenticated(true);
              sessionStorage.setItem("was_authenticated", "true");
            } else {
              setIsAuthenticated(false);
              clearAuthData();
            }
          } else {
            // Refresh failed, session expired
            setIsAuthenticated(false);
            clearAuthData();
            const wasAuthenticated = sessionStorage.getItem("was_authenticated");
            if (wasAuthenticated === "true") {
              toast.error("Your session has expired. Please login again.");
            }
            return;
          }
        } else {
          setIsAuthenticated(true);
          sessionStorage.setItem("was_authenticated", "true");
        }
      } catch (error) {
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
    // Immediate check for mandatory password reset
    if (
      isAuthenticated &&
      !isChecking &&
      needsPasswordReset() &&
      !isChangePasswordRoute(pathname)
    ) {
      window.location.href = CHANGE_PASSWORD_ROUTE;
      return;
    }

    // Immediate check for agent dashboard terms acceptance - bypass redirectingRef
    if (
      isAuthenticated &&
      !isChecking &&
      pathname === "/dnc/agent/dashboard" &&
      !needsPasswordReset() &&
      needsTermsAcceptance()
    ) {
      const user = localStorage.getItem("user");
      const role: any = user ? JSON.parse(user)?.role_code : null;

      if (role === "agent" || role === "Agent") {
        window.location.href = "/dnc/agent/terms-acceptance";
        return;
      }
    }

    if (isChecking || isAuthenticated === null || redirectingRef.current) return;

    /* Save current URL for authenticated users on protected routes */
    if (isAuthenticated && !isPublicRoute(pathname) && !isTermsAcceptanceRoute(pathname)) {
      saveCurrentUrl(pathname);
    }

    /* Not logged in */
    if (!isAuthenticated && !isPublicRoute(pathname)) {
      redirectingRef.current = true;
      router.replace("/dnc");
      return;
    }

    /* Logged in → must change temporary password */
    if (
      isAuthenticated &&
      needsPasswordReset() &&
      !isChangePasswordRoute(pathname)
    ) {
      redirectingRef.current = true;
      router.replace(CHANGE_PASSWORD_ROUTE);
      resetRedirectingRef();
      return;
    }

    /* Logged in → needs terms */
    if (
      isAuthenticated &&
      !isPublicRoute(pathname) &&
      !isTermsAcceptanceRoute(pathname) &&
      !isChangePasswordRoute(pathname) &&
      needsTermsAcceptance()
    ) {
      redirectingRef.current = true;
      const user = localStorage.getItem("user");
      const role: any = user ? JSON.parse(user)?.role_code : null;

      if (role === "agent" || role === "Agent") {
        router.replace("/dnc/agent/terms-acceptance");
        return;
      }
      // router.replace("/dnc/admin/dashboard");
      return;
    }

    /* User is authenticated - check permissions for protected routes */
    if (
      isAuthenticated &&
      !isPublicRoute(pathname) &&
      !isTermsAcceptanceRoute(pathname) &&
      !isChangePasswordRoute(pathname) &&
      !needsTermsAcceptance() &&
      !needsPasswordReset() &&
      pathname !== "/dnc/login"
    ) {
      // Get user permissions and role from localStorage
      const cachedPermissions = localStorage.getItem('user_permissions');
      const user = localStorage.getItem('user');

      if (cachedPermissions && user) {
        try {
          const permissions = JSON.parse(cachedPermissions);
          const userRole = JSON.parse(user)?.role_code;

          // Check if user has permission for this route
          if (!hasRoutePermission(pathname, permissions)) {
            redirectingRef.current = true;
            toast.error("You don't have permission to access this page.");

            // Redirect to appropriate fallback route
            const fallbackRoute = getFallbackRoute(pathname);
            router.replace(fallbackRoute);
            resetRedirectingRef();
            return;
          }
        } catch (error) {
          console.error('Error checking permissions:', error);
          // On error, allow access but log the issue
        }
      }
      // User is authenticated - allow access
      return;
    }

    /* Agent on dashboard but needs terms acceptance */
    if (
      isAuthenticated &&
      pathname === "/dnc/agent/dashboard" &&
      needsTermsAcceptance()
    ) {
      if (!redirectingRef.current) {
        redirectingRef.current = true;
        const user = localStorage.getItem("user");
        const role: any = user ? JSON.parse(user)?.role_code : null;

        if (role === "agent" || role === "Agent") {
          router.replace("/dnc/agent/terms-acceptance");
          resetRedirectingRef();
        }
        return;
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
          const cachedPermissions = localStorage.getItem('user_permissions');

          // Check if there's an intended URL to redirect to
          const intendedUrl = intendedUrlRef.current;

          if (intendedUrl && intendedUrl !== "/dnc/login" && !isTermsAcceptanceRoute(intendedUrl)) {
            // Redirect to intended URL
            router.replace(intendedUrl);
            intendedUrlRef.current = null; // Clear after use
          } else if (role === "agent" || role === "Agent") {
            // For agents, use permission-based routing
            if (cachedPermissions) {
              try {
                const permissions = JSON.parse(cachedPermissions);
                const defaultRoute = getDefaultRouteForUser(permissions, role);
                router.replace(defaultRoute);
              } catch (error) {
                console.error('Error parsing permissions:', error);
                router.replace("/dnc/agent/dashboard");
              }
            } else {
              router.replace("/dnc/agent/dashboard");
            }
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
      const cachedPermissions = localStorage.getItem('user_permissions');

      try {
        const role = user ? JSON.parse(user)?.role_code : null;

        redirectingRef.current = true;

        // Check if there's an intended URL to redirect to
        const intendedUrl = intendedUrlRef.current;

        if (needsPasswordReset()) {
          router.replace(CHANGE_PASSWORD_ROUTE);
        } else if (needsTermsAcceptance()) {
          if (role === "agent" || role === "Agent") {
            router.replace("/dnc/agent/terms-acceptance");
          } else {
            router.replace("/dnc/admin/dashboard");
          }
        } else if (intendedUrl && intendedUrl !== "/dnc/login") {
          // Redirect to intended URL
          router.replace(intendedUrl);
          intendedUrlRef.current = null; // Clear after use
        } else {
          // Check if there's a saved URL from before refresh
          const savedUrl = getSavedUrl();
          if (savedUrl && savedUrl !== pathname) {
            // If we have a saved URL and it's different from current, redirect there
            router.replace(savedUrl);
            clearSavedUrl(); // Clear after use
            return;
          }

          // No saved URL, use default routing based on role
          if (role === "agent" || role === "Agent") {
            // For agents, use permission-based routing
            if (cachedPermissions) {
              try {
                const permissions = JSON.parse(cachedPermissions);
                const defaultRoute = getDefaultRouteForUser(permissions, role);
                router.replace(defaultRoute);
              } catch (error) {
                console.error('Error parsing permissions:', error);
                router.replace("/dnc/agent/dashboard");
              }
            } else {
              router.replace("/dnc/agent/dashboard");
            }
          } else {
            router.replace("/dnc/admin/dashboard");
          }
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
        return;
      }

      const token = localStorage.getItem("access_token");

      if (!token || !isTokenValid(token)) {
        // Try to refresh token first
        const refreshSuccess = await refreshAccessToken();
        if (refreshSuccess) {
          const newToken = localStorage.getItem("access_token");
          if (!newToken || !isTokenValid(newToken)) {
            setIsAuthenticated(false);
            localStorage.removeItem('compliance_popup_showing');
            clearAuthData();
            router.replace("/dnc/login");
          }
        } else {
          // Refresh failed, clear auth and redirect to login
          setIsAuthenticated(false);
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

  return (
    <PermissionProvider>
      {children}
    </PermissionProvider>
  );
}
