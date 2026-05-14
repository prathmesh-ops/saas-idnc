"use client";

import React, { useEffect, createContext, useContext, ReactNode, useRef } from "react";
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
  // Cache auth validation result to reduce API calls
  const authCache = useRef({
    isValid: true,
    lastCheck: 0,
  });

  const validateUserStatus = async (): Promise<boolean> => {
    const now = Date.now();
    const cacheAge = now - authCache.current.lastCheck;
    
    // Use cached result if less than 5 minutes old
    if (cacheAge < 5 * 60 * 1000) {
      return authCache.current.isValid;
    }
    
    try {
      const isValid = await authService.validateUserStatus();
      authCache.current = { isValid, lastCheck: now };
      return isValid;
    } catch (error) {
      // Assume valid if check fails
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
    }, 2000);

    // Only check on visibility change, not periodic polling
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateUserStatus();
      }
    };

    // Add event listener
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      clearTimeout(initialCheckTimeout);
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
