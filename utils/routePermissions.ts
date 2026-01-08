import { UserPermissions } from '@/types/permissions';

interface RoutePermission {
  module: string;
  action: string;
}

// Define which routes require which permissions
export const ROUTE_PERMISSIONS: Record<string, RoutePermission> = {
  '/dnc/agent/dashboard': { module: 'dashboard', action: 'view' },
  '/dnc/agent/verify': { module: 'dnc_verification', action: 'verify_number' },
  '/dnc/agent/add-entry': { module: 'dnc_entries', action: 'add' },
  '/dnc/agent/bulk-upload': { module: 'dnc_entries', action: 'bulk_upload' },
  '/dnc/agent/my-entries': { module: 'dnc_entries', action: 'view_own' },
  '/dnc/agent/export': { module: 'dnc_entries', action: 'export' },
  '/dnc/agent/verification-history': { module: 'dnc_verification', action: 'view_history' },
  '/dnc/agent/activity': { module: 'dnc_activity', action: 'view_own_activity' },
  '/dnc/agent/reset-password': { module: 'user_management', action: 'reset_password' },
};

// Check if user has permission for a specific route
export function hasRoutePermission(pathname: string, permissions: UserPermissions): boolean {
  const routePermission = ROUTE_PERMISSIONS[pathname];
  
  // If no specific permission required for this route, allow access
  if (!routePermission) {
    return true;
  }
  
  // Check if user has the required permission
  const modulePermissions = permissions[routePermission.module];
  if (!modulePermissions) {
    return false;
  }
  
  return modulePermissions.includes(routePermission.action);
}

// Get the default redirect route for a user based on their permissions
export function getDefaultRouteForUser(permissions: UserPermissions, userRole: string): string {
  if (userRole === 'agent' || userRole === 'Agent') {
    // Check if agent has dashboard permission
    if (hasRoutePermission('/dnc/agent/dashboard', permissions)) {
      return '/dnc/agent/dashboard';
    }
    // If no dashboard permission, check for any other agent route
    for (const [route, permission] of Object.entries(ROUTE_PERMISSIONS)) {
      if (route.startsWith('/dnc/agent/') && hasRoutePermission(route, permissions)) {
        return route;
      }
    }
    // No agent permissions - redirect to terms acceptance or login
    return '/dnc/agent/terms-acceptance';
  }
  
  // Default for admin
  return '/dnc/admin/dashboard';
}

// Get all routes user has access to
export function getAccessibleRoutes(permissions: UserPermissions, userRole: string): string[] {
  const routes: string[] = [];
  
  for (const [route, permission] of Object.entries(ROUTE_PERMISSIONS)) {
    if (route.includes(userRole.toLowerCase()) && hasRoutePermission(route, permissions)) {
      routes.push(route);
    }
  }
  
  return routes;
}
