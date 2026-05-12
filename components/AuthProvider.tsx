"use client";

import React, { useEffect, createContext, useContext, ReactNode } from "react";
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
      // Assume valid if we can't check
      return true;
    }
  };

  useEffect(() => {
    // Only run status checks if user is authenticated
    if (!authService.isAuthenticated()) {
      return;
    }

    // Defer initial status check to not block initial render
    const initialCheckTimeout = setTimeout(() => {
      validateUserStatus();
    }, 1000);

    // Set up periodic status checks (every 60 seconds instead of 30 to reduce load)
    const statusCheckInterval = setInterval(() => {
      validateUserStatus();
    }, 60000);

    // Set up visibility change listener to check status when user returns to tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateUserStatus();
      }
    };

    // Add event listener (removed focus listener to reduce API calls)
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      clearTimeout(initialCheckTimeout);
      clearInterval(statusCheckInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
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

// Memoize AuthProvider to prevent unnecessary re-renders
export default React.memo(AuthProvider);
