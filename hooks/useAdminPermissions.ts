"use client";

import { usePermissions } from '@/contexts/PermissionContext';

/**
 * useAdminPermissions - Hook for admin permission checks
 * 
 * Provides permission checking with Organization Admin bypass
 * 
 * Usage:
 * const { canAccess, isOrgAdmin } = useAdminPermissions();
 * 
 * if (canAccess('dnc_agents', 'create')) {
 *   // Show create button
 * }
 */
export function useAdminPermissions() {
  const { hasPermission } = usePermissions();

  // Get user role
  const getUserRole = () => {
    if (typeof window !== 'undefined' && localStorage.getItem('user')) {
      const user = JSON.parse(localStorage.getItem('user')!);
      return user.role_code || user.role_name || '';
    }
    return '';
  };

  const userRole = getUserRole();
  const isOrgAdmin = userRole === 'organization_admin';
  const isSubAdmin = userRole === 'organization_subadmin';

  /**
   * Check if user can access a specific permission
   * Organization Admin always returns true
   */
  const canAccess = (module: string, action: string): boolean => {
    // Organization Admin has full access
    if (isOrgAdmin) return true;

    // Check permission for other roles (including Sub-Admin)
    return hasPermission(module, action);
  };

  /**
   * Check if user has ANY permission for a module
   * Useful for showing sections where user has partial access
   */
  const hasAnyPermission = (module: string): boolean => {
    // Organization Admin has full access
    if (isOrgAdmin) return true;

    // Check if user has any permission for this module
    const permissions = JSON.parse(localStorage.getItem('user_permissions') || '{}');
    if (permissions[module]) {
      return Object.values(permissions[module]).some(value => value === true);
    }
    return false;
  };

  /**
   * Get all permissions for a specific module
   */
  const getModulePermissions = (module: string): Record<string, boolean> => {
    const permissions = JSON.parse(localStorage.getItem('user_permissions') || '{}');
    return permissions[module] || {};
  };

  return {
    canAccess,
    hasAnyPermission,
    getModulePermissions,
    isOrgAdmin,
    isSubAdmin,
    userRole
  };
}
