"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import permissionService from '@/services/permissionService';
import { UserPermissions } from '@/types/permissions';

interface PermissionContextType {
  permissions: UserPermissions;
  loading: boolean;
  hasPermission: (module: string, action: string) => boolean;
  hasAnyPermission: (module: string, actions: string[]) => boolean;
  hasAllPermissions: (module: string, actions: string[]) => boolean;
  refreshPermissions: () => Promise<void>;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
}

function getInitialPermissions(): UserPermissions {
  if (typeof window === 'undefined') return {};
  try {
    const cached = localStorage.getItem('user_permissions');
    return cached ? JSON.parse(cached) : {};
  } catch {
    return {};
  }
}

function hasCachedPermissions(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('user_permissions');
}

export function PermissionProvider({ children }: PermissionProviderProps) {
  const [permissions, setPermissions] = useState<UserPermissions>(getInitialPermissions);
  // Always start with loading=false for instant render - use cached data initially
  const [loading, setLoading] = useState(false);

  const fetchPermissions = async (background = false) => {
    try {
      // Never show loading spinner - use cached data for instant render
      if (!background) setLoading(false);

      // Check if user is logged in
      const token = localStorage.getItem('access_token');
      if (!token) {
        if (!background) { setPermissions({}); setLoading(false); }
        return;
      }

      // Skip API call on compliance acceptance or change-password pages — use cache only
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path === '/dnc/agent/terms-acceptance' || path === '/dnc/change-password') {
          setLoading(false);
          return;
        }
      }

      // Skip API call if forced password reset is pending — use cache only
      try {
        const userStr = localStorage.getItem('user');
        if (userStr && JSON.parse(userStr).reset_password_required === true) {
          setLoading(false);
          return;
        }
      } catch {
        // ignore parse errors
      }

      // Skip API call if terms pending — use cache only
      const acceptedTerms = localStorage.getItem('user_accepted_all_terms');
      const pendingTermsCount = parseInt(localStorage.getItem('pending_terms_count') || '0', 10);
      if (acceptedTerms === 'false' || pendingTermsCount > 0) {
        setLoading(false);
        return;
      }

      // Fetch fresh permissions from API in the background
      const response = await permissionService.getCurrentUserPermissions();
      setPermissions(response.permissions);
      localStorage.setItem('user_permissions', JSON.stringify(response.permissions));
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
      // On background refresh failure keep stale cache — don't clear it
      if (!background) {
        setPermissions({});
        localStorage.removeItem('user_permissions');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Always fetch in background - never block render
    fetchPermissions(true);
  }, []);

  const hasPermission = useCallback((module: string, action: string): boolean => {
    return permissionService.hasPermission(permissions, module, action);
  }, [permissions]);

  const hasAnyPermission = useCallback((module: string, actions: string[]): boolean => {
    return permissionService.hasAnyPermission(permissions, module, actions);
  }, [permissions]);

  const hasAllPermissions = useCallback((module: string, actions: string[]): boolean => {
    return permissionService.hasAllPermissions(permissions, module, actions);
  }, [permissions]);

  const refreshPermissions = useCallback(async () => {
    await fetchPermissions();
  }, []);

  const contextValue = useMemo(() => ({
    permissions,
    loading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    refreshPermissions,
  }), [permissions, loading, hasPermission, hasAnyPermission, hasAllPermissions, refreshPermissions]);

  // Listen for permission changes from other tabs and login events
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user_permissions') {
        if (e.newValue) {
          try {
            // Permissions updated (login, etc.), update state immediately
            setPermissions(JSON.parse(e.newValue));
          } catch (error) {
            console.error('Error parsing permissions from storage event:', error);
            setPermissions({});
          }
        } else {
          // Permissions cleared (logout, etc.)
          setPermissions({});
        }
      }
    };

    const handlePermissionsUpdated = () => {
      const cachedPermissions = localStorage.getItem('user_permissions');
      if (cachedPermissions) {
        try {
          setPermissions(JSON.parse(cachedPermissions));
        } catch (error) {
          console.error('Error parsing permissions from permissions_updated event:', error);
          setPermissions({});
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('permissions_updated', handlePermissionsUpdated);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('permissions_updated', handlePermissionsUpdated);
    };
  }, []);

  return (
    <PermissionContext.Provider value={contextValue}>
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  return context;
}

// Custom hook for checking a single permission
export function usePermission(module: string, action: string): boolean {
  const { hasPermission } = usePermissions();
  return hasPermission(module, action);
}
