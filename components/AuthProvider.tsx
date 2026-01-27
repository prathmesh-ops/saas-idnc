"use client";

import { useEffect, createContext, useContext, ReactNode } from "react";
import authService from "@/services/authService";

interface AuthContextType {
  validateUserStatus: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Check user status periodically
  const validateUserStatus = async (): Promise<boolean> => {
    try {
      return await authService.validateUserStatus();
    } catch (error) {
      console.error("Error validating user status:", error);
      return true; // Assume valid if we can't check
    }
  };

  useEffect(() => {
    // Only run status checks if user is authenticated
    if (!authService.isAuthenticated()) {
      return;
    }

    // Check status immediately on mount
    validateUserStatus();

    // Set up periodic status checks (every 30 seconds)
    const statusCheckInterval = setInterval(() => {
      validateUserStatus();
    }, 30000);

    // Set up visibility change listener to check status when user returns to tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateUserStatus();
      }
    };

    // Set up focus listener to check status when window gains focus
    const handleFocus = () => {
      validateUserStatus();
    };

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // Cleanup
    return () => {
      clearInterval(statusCheckInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const value: AuthContextType = {
    validateUserStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
