"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

export function PermissionProvider({ children }: PermissionProviderProps) {
  const [permissions, setPermissions] = useState<UserPermissions>({});
  const [loading, setLoading] = useState(true);

  const fetchPermissions = async () => {
    try {
      setLoading(true);

      // Check if user is logged in
      const token = localStorage.getItem('access_token');
      if (!token) {
        setPermissions({});
        setLoading(false);
        return;
      }

      // Check if user has pending terms to accept
      const acceptedTerms = localStorage.getItem('user_accepted_all_terms');
      const pendingTermsCount = parseInt(localStorage.getItem('pending_terms_count') || '0', 10);

      // If terms are not accepted, skip API call and use cached permissions
      if (acceptedTerms === 'false' || pendingTermsCount > 0) {

        // Try to use cached permissions if available
        const cachedPermissions = localStorage.getItem('user_permissions');
        if (cachedPermissions) {
          try {
            setPermissions(JSON.parse(cachedPermissions));
          } catch (e) {
            setPermissions({});
          }
        } else {
          setPermissions({});
        }

        setLoading(false);
        return;
      }

      // Try to get permissions from localStorage first for faster load
      const cachedPermissions = localStorage.getItem('user_permissions');
      if (cachedPermissions) {
        try {
          setPermissions(JSON.parse(cachedPermissions));
        } catch (e) {
          // Invalid cache, ignore
        }
      }

      // Fetch fresh permissions from API (only if terms are accepted)
      const response = await permissionService.getCurrentUserPermissions();
      setPermissions(response.permissions);

      // Cache permissions in localStorage
      localStorage.setItem('user_permissions', JSON.stringify(response.permissions));
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
      // Clear invalid permissions
      setPermissions({});
      localStorage.removeItem('user_permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  const hasPermission = (module: string, action: string): boolean => {
    return permissionService.hasPermission(permissions, module, action);
  };

  const hasAnyPermission = (module: string, actions: string[]): boolean => {
    return permissionService.hasAnyPermission(permissions, module, actions);
  };

  const hasAllPermissions = (module: string, actions: string[]): boolean => {
    return permissionService.hasAllPermissions(permissions, module, actions);
  };

  const refreshPermissions = async () => {
    await fetchPermissions();
  };

  // Main effect for fetching permissions on mount
  useEffect(() => {
    // Check for permissions immediately on mount (for login redirects)
    const cachedPermissions = localStorage.getItem('user_permissions');
    if (cachedPermissions) {
      try {
        setPermissions(JSON.parse(cachedPermissions));
        setLoading(false);
        return; // Skip API fetch if we have fresh permissions from login
      } catch (e) {
        // Invalid cache, continue with API fetch
      }
    }

    // No cached permissions or invalid cache, fetch from API
    fetchPermissions();
  }, []);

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

  // Check for permission updates periodically (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      const token = localStorage.getItem('access_token');
      if (token) {
        fetchPermissions();
      }
    }, 60 * 1000); // 1 minute

    return () => clearInterval(interval);
  }, []);

  return (
    <PermissionContext.Provider
      value={{
        permissions,
        loading,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        refreshPermissions,
      }}
    >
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
