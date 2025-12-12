"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PageLoader } from "@/components/ui/page-loader";
import { toast } from "react-toastify";

interface AuthProviderProps {
  children: React.ReactNode;
}

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  "/dnc/login",
  "/dnc/forgot-password",
  "/dnc/reset-password",
  "/dnc",
];

// Check if route is public
const isPublicRoute = (pathname: string): boolean => {
  return PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}?`));
};

// Validate token expiration
const isTokenValid = (token: string): boolean => {
  try {
    if (!token || typeof token !== 'string') return false;
    
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Decode JWT token (basic check)
    const payload = JSON.parse(atob(parts[1]));
    const expirationTime = payload.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    
    // Add 30-second buffer to handle clock skew
    const bufferTime = 30 * 1000;
    
    return expirationTime > (currentTime + bufferTime);
  } catch (error) {
    console.error("Token validation error:", error);
    return false;
  }
};

// Handle session timeout and redirect
const handleSessionTimeout = (router: any, pathname: string) => {
  clearAuthData();
  
  // Only show toast and redirect if not already on login page
  if (pathname !== "/dnc/login") {
    toast.error("Your session has expired. Please login again.");
    router.push("/dnc/login");
  }
};

// Clear all auth data
const clearAuthData = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  localStorage.removeItem("remember_me");
  sessionStorage.clear();
};

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      try {
        // Check if user is authenticated
        const token = localStorage.getItem("access_token");
        const user = localStorage.getItem("user");
        
        // If no token or user, not authenticated
        if (!token || !user) {
          setIsAuthenticated(false);
          
          // Clear any stale data
          if (!token && user) {
            clearAuthData();
          }
        } else {
          // Validate token expiration
          const tokenValid = isTokenValid(token);
          
          if (!tokenValid) {
            // Token expired - handle session timeout
            setIsAuthenticated(false);
            handleSessionTimeout(router, pathname);
            setIsChecking(false);
            return;
          } else {
            setIsAuthenticated(true);
          }
        }

      } catch (error) {
        console.error("Auth check error:", error);
        setIsAuthenticated(false);
      } finally {
        setIsChecking(false);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Separate effect for handling redirects based on auth state
  useEffect(() => {
    if (isChecking || isAuthenticated === null) {
      return;
    }

    // If not authenticated and trying to access protected route
    if (!isAuthenticated && !isPublicRoute(pathname)) {
      router.replace("/dnc/login");
      return;
    }

    // If authenticated and trying to access login page, redirect to dashboard
    if (isAuthenticated && pathname === "/dnc/login") {
      const user = localStorage.getItem("user");
      if (user) {
        try {
          const userData = JSON.parse(user);
          const userRole = userData.role_code;
          
          if (userRole === "agent") {
            router.replace("/dnc/verify");
          } else {
            router.replace("/dnc/admin/dashboard");
          }
        } catch {
          router.replace("/dnc/admin/dashboard");
        }
      } else {
        router.replace("/dnc/admin/dashboard");
      }
      return;
    }
  }, [isAuthenticated, pathname, router, isChecking]);

  // Periodic token validation
  useEffect(() => {
    if (isPublicRoute(pathname)) {
      return;
    }
    
    // Set up periodic token validation (every 30 seconds for better responsiveness)
    const tokenCheckInterval = setInterval(() => {
      const token = localStorage.getItem("access_token");
      
      if (token && !isPublicRoute(pathname)) {
        const tokenValid = isTokenValid(token);
        
        if (!tokenValid) {
          setIsAuthenticated(false);
          handleSessionTimeout(router, pathname);
        }
      }
    }, 30000); // Check every 30 seconds
    
    // Handle page visibility change (user returns to tab)
    const handleVisibilityChange = () => {
      if (!document.hidden && !isPublicRoute(pathname)) {
        const token = localStorage.getItem("access_token");
        
        if (token) {
          const tokenValid = isTokenValid(token);
          
          if (!tokenValid) {
            setIsAuthenticated(false);
            handleSessionTimeout(router, pathname);
          }
        }
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    
    return () => {
      clearInterval(tokenCheckInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pathname, router]);

  // Show loader while checking authentication
  // if (isChecking) {
  //   return <PageLoader message="Verifying authentication..." />;
  // }

  // Show loader while redirecting to login
  if (isAuthenticated === false && !isPublicRoute(pathname)) {
    return <PageLoader message="Redirecting to login..." />;
  }

  return <>{children}</>;
}
