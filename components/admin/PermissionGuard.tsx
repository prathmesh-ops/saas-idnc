"use client";

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { usePermissions } from '@/contexts/PermissionContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

interface PermissionGuardProps {
  children: ReactNode;
  requiredPermission?: {
    module: string;
    action: string;
  };
  fallbackUrl?: string;
  showLoading?: boolean;
}

/**
 * PermissionGuard - Protects admin components based on user permissions
 * 
 * Usage:
 * <PermissionGuard requiredPermission={{ module: 'dnc_agents', action: 'create' }}>
 *   <YourComponent />
 * </PermissionGuard>
 * 
 * Features:
 * - Pure permission-based access (no role restrictions)
 * - Organization Admin always has access
 * - Organization Sub-Admin access based on their permissions
 * - Automatic redirect if permission denied
 */
export function PermissionGuard({
  children,
  requiredPermission,
  fallbackUrl = '/dnc/admin/dashboard',
  showLoading = true
}: PermissionGuardProps) {
  const router = useRouter();
  const { hasPermission, loading } = usePermissions();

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

  useEffect(() => {
    // Wait for permissions to load
    if (loading) return;

    // Organization Admin always has access
    if (isOrgAdmin) return;

    // If no permission required, allow access
    if (!requiredPermission) return;

    // Check if user has required permission
    const hasAccess = hasPermission(requiredPermission.module, requiredPermission.action);

    if (!hasAccess) {
      // Redirect to fallback URL if no permission
      router.push(fallbackUrl);
    }
  }, [loading, hasPermission, requiredPermission, fallbackUrl, router, isOrgAdmin]);

  // Show loading state while checking permissions
  if (loading && showLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  // Organization Admin always has access
  if (isOrgAdmin) {
    return <>{children}</>;
  }

  // If no permission required, show children
  if (!requiredPermission) {
    return <>{children}</>;
  }

  // Check permission
  const hasAccess = hasPermission(requiredPermission.module, requiredPermission.action);

  // Render children if permission granted
  if (hasAccess) {
    return <>{children}</>;
  }

  // Don't render anything while redirecting
  return null;
}
