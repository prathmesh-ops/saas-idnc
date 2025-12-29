"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import authService from "@/services/authService";

// Handle session timeout from API responses
export function SessionTimeoutHandler() {
  const router = useRouter();

  useEffect(() => {
    // Listen for storage events from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      // Don't redirect if already on login page
      if (e.key === "session_expired" && !window.location.pathname.includes('/login')) {
        // Check if compliance popup is showing - don't redirect if it is
        const isCompliancePopupShowing = localStorage.getItem('compliance_popup_showing') === 'true';
        if (isCompliancePopupShowing) {
          console.log('Compliance popup is showing - skipping storage session expired redirect');
          return;
        }
        
        toast.error("Your session has expired. Please login again.");
        router.push("/dnc/login");
      }
    };

    // Listen for custom events from API interceptors
    const handleSessionExpired = async () => {
      // Don't redirect if already on login page
      if (window.location.pathname.includes('/login')) {
        return;
      }
      
      // Check if compliance popup is showing - don't redirect if it is
      const isCompliancePopupShowing = localStorage.getItem('compliance_popup_showing') === 'true';
      if (isCompliancePopupShowing) {
        console.log('Compliance popup is showing - skipping session timeout redirect');
        return;
      }
      
      try {
        // Call logout API to properly terminate session
        await authService.logout();
      } catch (error) {
        // Continue with local cleanup even if API call fails
        authService.clearAuthData();
      }
      
      // Notify other tabs
      localStorage.setItem("session_expired", Date.now().toString());
      localStorage.removeItem("session_expired");
      
      toast.error("Your session has expired. Please login again.");
      router.push("/dnc/login");
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("sessionExpired", handleSessionExpired);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("sessionExpired", handleSessionExpired);
    };
  }, [router]);

  return null;
}
