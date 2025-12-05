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
    // Decode JWT token (basic check)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    
    return expirationTime > currentTime;
  } catch (error) {
    console.error("Token validation error:", error);
    return false;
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
            // Token expired - clear auth data and redirect
            clearAuthData();
            setIsAuthenticated(false);
            
            if (!isPublicRoute(pathname)) {
              toast.error("Your session has expired. Please login again.");
              router.push("/dnc/login");
              return;
            }
          } else {
            setIsAuthenticated(true);
          }
        }
        
        const authenticated = isAuthenticated !== false;

        // If not authenticated and trying to access protected route
        if (!authenticated && !isPublicRoute(pathname)) {
          router.push("/dnc/login");
          return;
        }

        // If authenticated and trying to access login page, redirect to dashboard
        if (authenticated && pathname === "/dnc/login") {
          router.push("/dnc/admin/dashboard");
          return;
        }

        // If accessing root /dnc, redirect based on auth status
        if (pathname === "/dnc") {
          if (authenticated) {
            router.push("/dnc/admin/dashboard");
          } else {
            router.push("/dnc/login");
          }
          return;
        }

      } catch (error) {
        console.error("Auth check error:", error);
        setIsAuthenticated(false);
        if (!isPublicRoute(pathname)) {
          router.push("/dnc/login");
        }
      } finally {
        setIsChecking(false);
      }
    };

    checkAuth();
    
    // Set up periodic token validation (every 60 seconds)
    const tokenCheckInterval = setInterval(() => {
      const token = localStorage.getItem("access_token");
      
      if (token && !isPublicRoute(pathname)) {
        const tokenValid = isTokenValid(token);
        
        if (!tokenValid) {
          clearAuthData();
          setIsAuthenticated(false);
          toast.error("Your session has expired. Please login again.");
          router.push("/dnc/login");
        }
      }
    }, 60000); // Check every 60 seconds
    
    return () => clearInterval(tokenCheckInterval);
  }, [pathname, router]);

  // Show loader while checking authentication
  if (isChecking) {
    return <PageLoader message="Verifying authentication..." />;
  }

  // Show loader while redirecting
  if (isAuthenticated === false && !isPublicRoute(pathname)) {
    return <PageLoader message="Redirecting to login..." />;
  }

  if (isAuthenticated === true && pathname === "/dnc/login") {
    return <PageLoader message="Redirecting to dashboard..." />;
  }

  return <>{children}</>;
}
