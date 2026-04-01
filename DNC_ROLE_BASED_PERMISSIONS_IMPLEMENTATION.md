# DNC Role-Based Permissions Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing a comprehensive role-based access control (RBAC) system for the DNC (Do Not Call) application. The permissions data will come from the user object after login and will control access to all features based on admin and agent roles.

## Permission Structure

The permissions are defined in a hierarchical JSON structure:

```json
{
  "roles": {
    "admin": {
      "description": "Full administrative access to all DNC features",
      "permissions": {
        "dnc_entries": {
          "read": true,
          "create": true,
          "update": true,
          "delete": true,
          "bulk_import": true,
          "export": true,
          "view_all": true
        },
        "dnc_agents": {
          "read": true,
          "create": true,
          "update": true,
          "delete": true,
          "activate": true,
          "deactivate": true,
          "reset_password": true,
          "bulk_import": true,
          "export": true
        },
        "dnc_compliance": {
          "read": true,
          "create": true,
          "update": true,
          "delete": true,
          "manage_terms": true,
          "view_audit_logs": true
        },
        "dnc_verification": {
          "verify": true,
          "bulk_verify": true,
          "view_verification_history": true
        },
        "dnc_dashboard": {
          "view": true,
          "view_analytics": true,
          "view_reports": true,
          "export_reports": true
        },
        "dnc_activity": {
          "view": true,
          "export": true,
          "filter_by_user": true,
          "filter_by_date": true
        },
        "dnc_federal_registry": {
          "sync": true,
          "view_sync_status": true,
          "manage_sync_settings": true
        },
        "dnc_internal_registry": {
          "manage": true,
          "bulk_operations": true,
          "export": true,
          "import": true
        }
      }
    },
    "agent": {
      "description": "Limited access for DNC agents to manage their own entries",
      "permissions": {
        "dnc_entries": {
          "read": true,
          "create": true,
          "update": true,
          "delete": false,
          "bulk_import": false,
          "export": false,
          "view_all": false,
          "view_own_only": true
        },
        "dnc_agents": {
          "reset_password": false,
          "view_own_profile": true
        },
        "dnc_compliance": {
          "view_audit_logs": false,
          "accept_terms": true
        },
        "dnc_verification": {
          "verify": true,
          "bulk_verify": false,
          "view_verification_history": true,
          "view_own_only": true
        },
        "dnc_dashboard": {
          "view": true,
          "view_analytics": false,
          "view_reports": false,
          "export_reports": false,
          "view_own_stats": true
        },
        "dnc_activity": {
          "view": false,
          "export": false,
          "filter_by_user": false,
          "filter_by_date": false,
          "view_own_activity": true
        },
        "dnc_internal_registry": {
          "manage": false,
          "bulk_operations": false,
          "export": false,
          "import": false,
          "view": true
        }
      }
    }
  }
}
```

## Implementation Steps

### Step 1: Create Permission Types and Interfaces

Create a new file for TypeScript interfaces:

**File: `types/permissions.ts`**

```typescript
export interface Permission {
  [key: string]: boolean;
}

export interface PermissionCategory {
  [key: string]: Permission;
}

export interface RolePermissions {
  description: string;
  permissions: PermissionCategory;
}

export interface PermissionsData {
  roles: {
    admin: RolePermissions;
    agent: RolePermissions;
  };
}

export interface UserWithPermissions {
  id: string;
  email: string;
  role_code: 'admin' | 'agent';
  permissions: PermissionCategory;
}
```

### Step 2: Create Permission Utilities

**File: `utils/permissions.ts`**

```typescript
import { PermissionCategory, UserWithPermissions } from '@/types/permissions';

// Default permissions data
export const DEFAULT_PERMISSIONS = {
  roles: {
    admin: {
      description: "Full administrative access to all DNC features",
      permissions: {
        dnc_entries: {
          read: true,
          create: true,
          update: true,
          delete: true,
          bulk_import: true,
          export: true,
          view_all: true
        },
        dnc_agents: {
          read: true,
          create: true,
          update: true,
          delete: true,
          activate: true,
          deactivate: true,
          reset_password: true,
          bulk_import: true,
          export: true
        },
        dnc_compliance: {
          read: true,
          create: true,
          update: true,
          delete: true,
          manage_terms: true,
          view_audit_logs: true
        },
        dnc_verification: {
          verify: true,
          bulk_verify: true,
          view_verification_history: true
        },
        dnc_dashboard: {
          view: true,
          view_analytics: true,
          view_reports: true,
          export_reports: true
        },
        dnc_activity: {
          view: true,
          export: true,
          filter_by_user: true,
          filter_by_date: true
        },
        dnc_federal_registry: {
          sync: true,
          view_sync_status: true,
          manage_sync_settings: true
        },
        dnc_internal_registry: {
          manage: true,
          bulk_operations: true,
          export: true,
          import: true
        }
      }
    },
    agent: {
      description: "Limited access for DNC agents to manage their own entries",
      permissions: {
        dnc_entries: {
          read: true,
          create: true,
          update: true,
          delete: false,
          bulk_import: false,
          export: false,
          view_all: false,
          view_own_only: true
        },
        dnc_agents: {
          reset_password: false,
          view_own_profile: true
        },
        dnc_compliance: {
          view_audit_logs: false,
          accept_terms: true
        },
        dnc_verification: {
          verify: true,
          bulk_verify: false,
          view_verification_history: true,
          view_own_only: true
        },
        dnc_dashboard: {
          view: true,
          view_analytics: false,
          view_reports: false,
          export_reports: false,
          view_own_stats: true
        },
        dnc_activity: {
          view: false,
          export: false,
          filter_by_user: false,
          filter_by_date: false,
          view_own_activity: true
        },
        dnc_internal_registry: {
          manage: false,
          bulk_operations: false,
          export: false,
          import: false,
          view: true
        }
      }
    }
  }
};

// Permission checking utilities
export const hasPermission = (
  user: UserWithPermissions | null,
  category: string,
  permission: string
): boolean => {
  if (!user || !user.permissions) return false;
  
  const categoryPermissions = user.permissions[category];
  return categoryPermissions ? categoryPermissions[permission] === true : false;
};

export const hasAnyPermission = (
  user: UserWithPermissions | null,
  category: string,
  permissions: string[]
): boolean => {
  return permissions.some(permission => hasPermission(user, category, permission));
};

export const hasAllPermissions = (
  user: UserWithPermissions | null,
  category: string,
  permissions: string[]
): boolean => {
  return permissions.every(permission => hasPermission(user, category, permission));
};

// Get user permissions from user object
export const getUserPermissions = (user: any): PermissionCategory => {
  if (!user) return {};
  
  const userRole = user.role_code;
  const roleData = DEFAULT_PERMISSIONS.roles[userRole as keyof typeof DEFAULT_PERMISSIONS.roles];
  
  return roleData ? roleData.permissions : {};
};

// Enhanced user object with permissions
export const enhanceUserWithPermissions = (user: any): UserWithPermissions => {
  return {
    ...user,
    permissions: getUserPermissions(user)
  };
};
```

### Step 3: Create Permission Context

**File: `contexts/PermissionContext.tsx`**

```typescript
"use client";

import { createContext, useContext, ReactNode } from 'react';
import { UserWithPermissions } from '@/types/permissions';
import { enhanceUserWithPermissions } from '@/utils/permissions';

interface PermissionContextType {
  user: UserWithPermissions | null;
  hasPermission: (category: string, permission: string) => boolean;
  hasAnyPermission: (category: string, permissions: string[]) => boolean;
  hasAllPermissions: (category: string, permissions: string[]) => boolean;
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined);

interface PermissionProviderProps {
  children: ReactNode;
  user: any; // Raw user data from API
}

export function PermissionProvider({ children, user }: PermissionProviderProps) {
  const enhancedUser = user ? enhanceUserWithPermissions(user) : null;

  const hasPermission = (category: string, permission: string): boolean => {
    if (!enhancedUser || !enhancedUser.permissions) return false;
    
    const categoryPermissions = enhancedUser.permissions[category];
    return categoryPermissions ? categoryPermissions[permission] === true : false;
  };

  const hasAnyPermission = (category: string, permissions: string[]): boolean => {
    return permissions.some(permission => hasPermission(category, permission));
  };

  const hasAllPermissions = (category: string, permissions: string[]): boolean => {
    return permissions.every(permission => hasPermission(category, permission));
  };

  return (
    <PermissionContext.Provider
      value={{
        user: enhancedUser,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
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
```

### Step 4: Create Permission Components

**File: `components/permissions/PermissionGuard.tsx`**

```typescript
"use client";

import { ReactNode } from 'react';
import { usePermissions } from '@/contexts/PermissionContext';

interface PermissionGuardProps {
  category: string;
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({ 
  category, 
  permission, 
  children, 
  fallback = null 
}: PermissionGuardProps) {
  const { hasPermission } = usePermissions();

  if (!hasPermission(category, permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface AnyPermissionGuardProps {
  category: string;
  permissions: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function AnyPermissionGuard({ 
  category, 
  permissions, 
  children, 
  fallback = null 
}: AnyPermissionGuardProps) {
  const { hasAnyPermission } = usePermissions();

  if (!hasAnyPermission(category, permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface AllPermissionsGuardProps {
  category: string;
  permissions: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function AllPermissionsGuard({ 
  category, 
  permissions, 
  children, 
  fallback = null 
}: AllPermissionsGuardProps) {
  const { hasAllPermissions } = usePermissions();

  if (!hasAllPermissions(category, permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
```

### Step 5: Update Auth Provider

**File: `components/providers/auth-provider.tsx` (Update existing)**

Add permission context wrapping:

```typescript
import { PermissionProvider } from '@/contexts/PermissionContext';

// In the return statement, wrap children with PermissionProvider
return (
  <PermissionProvider user={user}>
    {children}
  </PermissionProvider>
);
```

### Step 6: Implement in Components

**Example: Admin Sidebar Component**

```typescript
"use client";

import { PermissionGuard, AnyPermissionGuard } from '@/components/permissions/PermissionGuard';

export function AdminSidebar() {
  return (
    <div className="sidebar">
      {/* DNC Entries Management */}
      <AnyPermissionGuard 
        category="dnc_entries" 
        permissions={["read", "create", "update", "delete"]}
        fallback={null}
      >
        <div className="menu-section">
          <h3>DNC Entries</h3>
          <PermissionGuard category="dnc_entries" permission="view_all">
            <Link href="/dnc/admin/internal-dnc">Internal DNC</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_entries" permission="bulk_import">
            <Link href="/dnc/admin/bulk-import">Bulk Import</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_entries" permission="export">
            <Link href="/dnc/admin/export">Export Data</Link>
          </PermissionGuard>
        </div>
      </AnyPermissionGuard>

      {/* Agent Management */}
      <AnyPermissionGuard 
        category="dnc_agents" 
        permissions={["read", "create", "update", "delete"]}
        fallback={null}
      >
        <div className="menu-section">
          <h3>Agent Management</h3>
          <PermissionGuard category="dnc_agents" permission="read">
            <Link href="/dnc/admin/agents">View Agents</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_agents" permission="create">
            <Link href="/dnc/admin/agents/create">Add Agent</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_agents" permission="bulk_import">
            <Link href="/dnc/admin/agents/bulk-import">Bulk Import</Link>
          </PermissionGuard>
        </div>
      </AnyPermissionGuard>

      {/* Compliance Management */}
      <AnyPermissionGuard 
        category="dnc_compliance" 
        permissions={["read", "create", "update", "delete"]}
        fallback={null}
      >
        <div className="menu-section">
          <h3>Compliance</h3>
          <PermissionGuard category="dnc_compliance" permission="manage_terms">
            <Link href="/dnc/admin/compliance-terms">Manage Terms</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_compliance" permission="view_audit_logs">
            <Link href="/dnc/admin/audit-logs">Audit Logs</Link>
          </PermissionGuard>
        </div>
      </AnyPermissionGuard>
    </div>
  );
}
```

**Example: Agent Sidebar Component**

```typescript
"use client";

import { PermissionGuard } from '@/components/permissions/PermissionGuard';

export function AgentSidebar() {
  return (
    <div className="sidebar">
      {/* DNC Entries */}
      <PermissionGuard category="dnc_entries" permission="read">
        <div className="menu-section">
          <h3>DNC Entries</h3>
          <PermissionGuard category="dnc_entries" permission="create">
            <Link href="/dnc/agent/add-entry">Add Entry</Link>
          </PermissionGuard>
          <PermissionGuard category="dnc_entries" permission="view_own_only">
            <Link href="/dnc/agent/my-entries">My Entries</Link>
          </PermissionGuard>
        </div>
      </PermissionGuard>

      {/* Verification */}
      <PermissionGuard category="dnc_verification" permission="verify">
        <div className="menu-section">
          <h3>Verification</h3>
          <PermissionGuard category="dnc_verification" permission="view_own_only">
            <Link href="/dnc/agent/verification">Verify Numbers</Link>
          </PermissionGuard>
        </div>
      </PermissionGuard>

      {/* Dashboard */}
      <PermissionGuard category="dnc_dashboard" permission="view">
        <div className="menu-section">
          <h3>Dashboard</h3>
          <Link href="/dnc/agent/dashboard">My Dashboard</Link>
        </div>
      </PermissionGuard>
    </div>
  );
}
```

### Step 7: Update API Calls

**File: `services/api.ts` (Update existing)**

Add permission headers to API calls:

```typescript
import { usePermissions } from '@/contexts/PermissionContext';

// Add permission checking to API calls
export const createAuthorizedApi = (user: UserWithPermissions | null) => {
  const api = axios.create({
    baseURL: getApiEndpoint(),
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': user?.role_code || '',
      'X-User-Permissions': JSON.stringify(user?.permissions || {}),
    },
  });

  // Add request interceptor to include user permissions
  api.interceptors.request.use((config) => {
    if (user) {
      config.headers['X-User-ID'] = user.id;
      config.headers['X-User-Role'] = user.role_code;
    }
    return config;
  });

  return api;
};
```

### Step 8: Create Permission Middleware for API

**File: `middleware/permissions.ts` (New API middleware)**

```typescript
import { Request, Response, NextFunction } from 'express';

export const checkPermission = (category: string, permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userPermissions = req.headers['x-user-permissions'];
    
    if (!userPermissions) {
      return res.status(403).json({ error: 'No permissions provided' });
    }

    try {
      const permissions = JSON.parse(userPermissions as string);
      const categoryPermissions = permissions[category];
      
      if (!categoryPermissions || !categoryPermissions[permission]) {
        return res.status(403).json({ 
          error: `Permission denied for ${category}:${permission}` 
        });
      }

      next();
    } catch (error) {
      return res.status(400).json({ error: 'Invalid permissions format' });
    }
  };
};
```

### Step 9: Update Redux Store (Optional)

**File: `store/slices/authSlice.ts`**

```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserWithPermissions } from '@/types/permissions';

interface AuthState {
  user: UserWithPermissions | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserWithPermissions>) => {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
    clearUser: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const { setUser, clearUser, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;
```

### Step 10: Testing Implementation

**File: `__tests__/permissions.test.ts`**

```typescript
import { hasPermission, getUserPermissions, enhanceUserWithPermissions } from '@/utils/permissions';

describe('Permissions', () => {
  const mockAdminUser = {
    id: '1',
    email: 'admin@test.com',
    role_code: 'admin',
  };

  const mockAgentUser = {
    id: '2',
    email: 'agent@test.com',
    role_code: 'agent',
  };

  test('admin should have all permissions', () => {
    const enhancedAdmin = enhanceUserWithPermissions(mockAdminUser);
    expect(hasPermission(enhancedAdmin, 'dnc_entries', 'delete')).toBe(true);
    expect(hasPermission(enhancedAdmin, 'dnc_agents', 'create')).toBe(true);
  });

  test('agent should have limited permissions', () => {
    const enhancedAgent = enhanceUserWithPermissions(mockAgentUser);
    expect(hasPermission(enhancedAgent, 'dnc_entries', 'delete')).toBe(false);
    expect(hasPermission(enhancedAgent, 'dnc_entries', 'create')).toBe(true);
  });

  test('user without permissions returns false', () => {
    expect(hasPermission(null, 'dnc_entries', 'read')).toBe(false);
  });
});
```

## Usage Examples

### 1. Protecting Routes

```typescript
// In a page component
import { PermissionGuard } from '@/components/permissions/PermissionGuard';

export default function AdminAgentsPage() {
  return (
    <PermissionGuard 
      category="dnc_agents" 
      permission="read"
      fallback={<div>Access Denied</div>}
    >
      <AgentsList />
    </PermissionGuard>
  );
}
```

### 2. Conditional Rendering

```typescript
import { usePermissions } from '@/contexts/PermissionContext';

export function EntriesTable() {
  const { hasPermission } = usePermissions();

  return (
    <table>
      {/* Table content */}
      {hasPermission('dnc_entries', 'delete') && (
        <td>
          <button>Delete Entry</button>
        </td>
      )}
    </table>
  );
}
```

### 3. API Integration

```typescript
import { createAuthorizedApi } from '@/services/api';

export function fetchEntries(user: UserWithPermissions) {
  const api = createAuthorizedApi(user);
  
  if (!hasPermission(user, 'dnc_entries', 'read')) {
    throw new Error('Permission denied');
  }

  return api.get('/api/dnc/entries');
}
```

## Implementation Checklist

- [ ] Create TypeScript interfaces for permissions
- [ ] Implement permission utilities and helpers
- [ ] Create PermissionContext and Provider
- [ ] Build PermissionGuard components
- [ ] Update AuthProvider to include permissions
- [ ] Implement permission checks in all UI components
- [ ] Update API calls to include permission headers
- [ ] Create server-side permission middleware
- [ ] Add comprehensive tests
- [ ] Update documentation

## Security Considerations

1. **Server-Side Validation**: Always validate permissions on the server, not just client-side
2. **Permission Caching**: Consider caching permissions to improve performance
3. **Audit Logging**: Log permission checks for security auditing
4. **Role Changes**: Handle role changes and permission updates gracefully
5. **Default Deny**: Use default deny policy for unknown permissions

## Performance Optimization

1. **Memoization**: Use React.memo for permission checks
2. **Context Optimization**: Split permission context if it grows too large
3. **Lazy Loading**: Load permission data only when needed
4. **Indexing**: Create efficient permission lookup structures

This implementation provides a robust, scalable permission system that can easily be extended with new roles and permissions as the application grows.
