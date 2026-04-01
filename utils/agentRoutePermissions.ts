// Route permission utilities for agent access control

// Define route permissions mapping
export const ROUTE_PERMISSIONS: Record<string, { module: string; action: string; fallback: string }> = {
  // Agent routes
  // Dashboard is accessible to all authenticated agents - UI elements are permission-controlled
  '/dnc/agent/verify': {
    module: 'dnc_verification',
    action: 'verify',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/add': {
    module: 'dnc_entries',
    action: 'create',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/bulk-upload': {
    module: 'dnc_entries',
    action: 'bulk_upload',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/my-entries': {
    module: 'dnc_entries',
    action: 'view_own_only',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/verification-history': {
    module: 'dnc_verification',
    action: 'view_history',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/activity': {
    module: 'dnc_activity',
    action: 'view_own_activity',
    fallback: '/dnc/agent/dashboard'
  },
  '/dnc/agent/change-password': {
    module: 'profile',
    action: 'change_password',
    fallback: '/dnc/agent/dashboard'
  }
};

// Check if user has permission for a specific route
export const hasRoutePermission = (pathname: string, permissions: any): boolean => {
  const routeConfig = ROUTE_PERMISSIONS[pathname];
  
  if (!routeConfig) {
    // Route doesn't require specific permission
    return true;
  }

  const { module, action } = routeConfig;
  
  // Check if user has the required permission
  if (permissions && permissions[module]) {
    return permissions[module][action] === true;
  }
  
  return false;
};

// Get default route for user based on their permissions
export const getDefaultRouteForUser = (permissions: any, userRole: string): string => {
  // For agents, dashboard is always accessible - UI elements are permission-controlled
  if (userRole === 'agent' || userRole === 'Agent') {
    return '/dnc/agent/dashboard';
  }
  
  // For other roles, return appropriate default
  if (
    userRole === 'admin' ||
    userRole === 'Admin' ||
    userRole === 'organization_admin' ||
    userRole === 'organization_subadmin'
  ) {
    return '/dnc/admin/dashboard';
  }
  
  return '/dnc/login';
};

// Get fallback route for when permission is denied
export const getFallbackRoute = (pathname: string): string => {
  const routeConfig = ROUTE_PERMISSIONS[pathname];
  return routeConfig?.fallback || '/dnc/agent/dashboard';
};
