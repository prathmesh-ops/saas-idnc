"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

// Handle session timeout from API responses
export function SessionTimeoutHandler() {
  const router = useRouter();

  useEffect(() => {
    // Listen for storage events from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "session_expired") {
        toast.error("Your session has expired. Please login again.");
        router.push("/dnc/login");
      }
    };

    // Listen for custom events from API interceptors
    const handleSessionExpired = () => {
      // Clear auth data
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("remember_me");
      sessionStorage.clear();
      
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
