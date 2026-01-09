# Admin Permission Implementation Guide

## Overview
This guide shows how to implement permission-based access control across all admin components.

**Key Principle**: Access is controlled by **permissions only**, not roles. Organization Sub-Admin gets access based on their permissions, same as Organization Admin.

---

## 1. Page-Level Protection

### Using PermissionGuard Component

Wrap entire pages with `PermissionGuard` to restrict access:

```tsx
import { PermissionGuard } from '@/components/admin/PermissionGuard';

export default function AgentManagementPage() {
  return (
    <PermissionGuard 
      requiredPermission={{ module: 'dnc_agents', action: 'create' }}
      fallbackUrl="/dnc/admin/dashboard"
    >
      <DashboardLayout>
        {/* Your page content */}
      </DashboardLayout>
    </PermissionGuard>
  );
}
```

**Features**:
- ✅ Organization Admin: Always has access (bypasses permission check)
- ✅ Organization Sub-Admin: Access based on their permissions
- ✅ Automatic redirect if no permission
- ✅ Loading state while checking permissions

---

## 2. Component-Level Permission Checks

### Using useAdminPermissions Hook

For conditional rendering within components:

```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export function AgentManagement() {
  const { canAccess, hasAnyPermission } = useAdminPermissions();

  return (
    <div>
      {/* Show create button only if user has create permission */}
      {canAccess('dnc_agents', 'create') && (
        <Button onClick={handleCreate}>Create Agent</Button>
      )}

      {/* Show delete button only if user has delete permission */}
      {canAccess('dnc_agents', 'delete') && (
        <Button onClick={handleDelete}>Delete</Button>
      )}

      {/* Show entire section if user has ANY agent permission */}
      {hasAnyPermission('dnc_agents') && (
        <div>Agent Management Section</div>
      )}
    </div>
  );
}
```

---

## 3. Implementation Examples

### Example 1: Agent Management Page

```tsx
// app/dnc/admin/agents/page.tsx
"use client";

import { PermissionGuard } from '@/components/admin/PermissionGuard';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export default function AgentsPage() {
  const { canAccess } = useAdminPermissions();

  return (
    <PermissionGuard 
      requiredPermission={{ module: 'dnc_agents', action: 'read' }}
    >
      <DashboardLayout sidebar={<AdminSidebar activeView="agents" />}>
        <div>
          {/* Create Agent - Only if user has create permission */}
          {canAccess('dnc_agents', 'create') && (
            <Button onClick={handleCreateAgent}>
              Create Agent
            </Button>
          )}

          {/* Agent List - Always shown if user can read */}
          <AgentList />

          {/* Bulk Import - Only if user has bulk_import permission */}
          {canAccess('dnc_agents', 'bulk_import') && (
            <Button onClick={handleBulkImport}>
              Bulk Import
            </Button>
          )}
        </div>
      </DashboardLayout>
    </PermissionGuard>
  );
}
```

### Example 2: Role Management Page

```tsx
// app/dnc/admin/role-management/page.tsx
"use client";

import { PermissionGuard } from '@/components/admin/PermissionGuard';

export default function RoleManagementPage() {
  return (
    <PermissionGuard 
      requiredPermission={{ module: 'roles', action: 'manage' }}
    >
      <DashboardLayout sidebar={<AdminSidebar activeView="role-management" />}>
        {/* Role Management Content */}
      </DashboardLayout>
    </PermissionGuard>
  );
}
```

### Example 3: Compliance Page

```tsx
// app/dnc/admin/compliance-terms/page.tsx
"use client";

import { PermissionGuard } from '@/components/admin/PermissionGuard';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export default function CompliancePage() {
  const { canAccess } = useAdminPermissions();

  return (
    <PermissionGuard 
      requiredPermission={{ module: 'dnc_compliance', action: 'read' }}
    >
      <DashboardLayout sidebar={<AdminSidebar activeView="compliance-terms" />}>
        {/* View compliance terms - Always shown if user can read */}
        <ComplianceTermsList />

        {/* Edit compliance - Only if user has manage_terms permission */}
        {canAccess('dnc_compliance', 'manage_terms') && (
          <Button onClick={handleEdit}>Edit Terms</Button>
        )}
      </DashboardLayout>
    </PermissionGuard>
  );
}
```

### Example 4: Settings Page

```tsx
// app/dnc/admin/settings/page.tsx
"use client";

import { PermissionGuard } from '@/components/admin/PermissionGuard';

export default function SettingsPage() {
  return (
    <PermissionGuard 
      requiredPermission={{ module: 'settings', action: 'manage' }}
    >
      <DashboardLayout sidebar={<AdminSidebar activeView="settings" />}>
        {/* Settings Content */}
      </DashboardLayout>
    </PermissionGuard>
  );
}
```

---

## 4. Permission Mapping

Based on user permissions, here's what Organization Sub-Admin can access:

### ✅ Available Features
| Feature | Required Permission | Sub-Admin Has? |
|---------|-------------------|----------------|
| Agent Management | `dnc_agents.create` | ✅ Yes |
| Internal DNC | `dnc_internal_registry.manage` | ✅ Yes |
| Activity Logs | `dnc_activity.view` | ✅ Yes |
| Dashboard | Always visible | ✅ Yes |

### ❌ Restricted Features
| Feature | Required Permission | Sub-Admin Has? |
|---------|-------------------|----------------|
| Role Management | `roles.manage` | ❌ No (not in permissions) |
| Compliance | `dnc_compliance.manage_terms` | ❌ No (false) |
| Fed DNC | `dnc_federal_registry.sync` | ❌ No (false) |
| Settings | `settings.manage` | ❌ No (not in permissions) |

---

## 5. Migration Checklist

For each admin page, follow these steps:

### Step 1: Add PermissionGuard
```tsx
import { PermissionGuard } from '@/components/admin/PermissionGuard';

// Wrap the entire page content
export default function YourPage() {
  return (
    <PermissionGuard requiredPermission={{ module: 'module_name', action: 'action_name' }}>
      {/* existing content */}
    </PermissionGuard>
  );
}
```

### Step 2: Add Component-Level Checks
```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

function YourComponent() {
  const { canAccess } = useAdminPermissions();

  return (
    <div>
      {canAccess('module', 'action') && <SensitiveComponent />}
    </div>
  );
}
```

### Step 3: Remove Role-Based Checks
```tsx
// ❌ REMOVE THIS
if (userRole !== 'organization_admin') {
  return <AccessDenied />;
}

// ✅ USE THIS INSTEAD
<PermissionGuard requiredPermission={{ module: 'module', action: 'action' }}>
  <YourContent />
</PermissionGuard>
```

---

## 6. Pages to Update

### High Priority
- ✅ `/dnc/admin/agents/page.tsx` - Agent Management
- ✅ `/dnc/admin/role-management/page.tsx` - Role Management
- ✅ `/dnc/admin/compliance-terms/page.tsx` - Compliance
- ✅ `/dnc/admin/settings/page.tsx` - Settings
- ✅ `/dnc/admin/fed-dnc/page.tsx` - Fed DNC

### Medium Priority
- `/dnc/admin/internal-dnc/page.tsx` - Internal DNC
- `/dnc/admin/activity/page.tsx` - Activity Logs
- `/dnc/admin/permissions/manage/[userId]/page.tsx` - User Permissions

### Low Priority
- `/dnc/admin/profile/page.tsx` - Profile (usually open to all)
- `/dnc/admin/dashboard/page.tsx` - Dashboard (always accessible)

---

## 7. Best Practices

### ✅ DO
- Use `PermissionGuard` for page-level protection
- Use `useAdminPermissions` for conditional rendering
- Organization Admin bypasses all permission checks
- Organization Sub-Admin gets access based on permissions
- Always specify fallback URL for redirects

### ❌ DON'T
- Don't use role-based checks (`if (role === 'organization_admin')`)
- Don't hardcode permission checks
- Don't forget to handle loading states
- Don't block Organization Admin access

---

## 8. Testing

Test each page with different permission sets:

1. **Organization Admin**: Should have full access to everything
2. **Organization Sub-Admin with all permissions**: Should have full access
3. **Organization Sub-Admin with limited permissions**: Should only access allowed features
4. **User with no permissions**: Should be redirected to dashboard

---

## Summary

**Key Changes**:
1. All admin pages wrapped with `PermissionGuard`
2. Component-level checks using `useAdminPermissions`
3. No role-based restrictions
4. Pure permission-based access control
5. Organization Admin always has full access
6. Organization Sub-Admin access based on their permissions
