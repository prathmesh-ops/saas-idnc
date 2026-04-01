# DNC Role-Based Permissions - Integration Guide

## Overview

This guide shows how to integrate the role-based permissions system into your existing DNC application using the actual API endpoints.

## Architecture Summary

```
┌─────────────────────────────────────────────────────────┐
│                    AuthProvider                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │          PermissionProvider                       │ │
│  │  - Fetches permissions from API on login          │ │
│  │  - Caches permissions in localStorage             │ │
│  │  - Provides permission checking functions         │ │
│  │                                                    │ │
│  │  ┌──────────────────────────────────────────────┐ │ │
│  │  │         Your App Components                  │ │ │
│  │  │  - Use PermissionGate for conditional render │ │ │
│  │  │  - Use usePermissions hook for logic         │ │ │
│  │  │  - Use usePermission for single checks       │ │ │
│  │  └──────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Files Created

### Core Infrastructure
1. **`types/permissions.ts`** - TypeScript interfaces matching API
2. **`services/permissionService.ts`** - API service for all permission endpoints
3. **`contexts/PermissionContext.tsx`** - React context and provider
4. **`components/permissions/PermissionGate.tsx`** - Permission guard components

### Example Implementations
5. **`components/admin/admin-sidebar-with-permissions.tsx`** - Admin sidebar example
6. **`components/agent/agent-sidebar-with-permissions.tsx`** - Agent sidebar example
7. **`app/dnc/admin/permissions/manage/[userId]/page.tsx`** - Permission management page

## Quick Start Integration

### Step 1: PermissionProvider is Already Integrated

The `PermissionProvider` is already wrapped in `AuthProvider`, so permissions are automatically available throughout your app after login.

**File: `components/providers/auth-provider.tsx`** (Already updated)
```tsx
return (
  <PermissionProvider>
    {children}
  </PermissionProvider>
);
```

### Step 2: Update Existing Components

Replace your current sidebars with the permission-aware versions:

#### For Admin Sidebar

**File: `app/dnc/admin/dashboard/page.tsx`**
```tsx
// Replace this:
import { AdminSidebar } from '@/components/admin-sidebar';

// With this:
import { AdminSidebarWithPermissions as AdminSidebar } from '@/components/admin/admin-sidebar-with-permissions';
```

#### For Agent Sidebar

**File: `app/dnc/agent/dashboard/page.tsx`**
```tsx
// Replace this:
import { AgentSidebar } from '@/components/agent/AgentSidebar';

// With this:
import { AgentSidebarWithPermissions as AgentSidebar } from '@/components/agent/agent-sidebar-with-permissions';
```

### Step 3: Protect UI Elements

#### Example: DNC Entries Table Actions

**File: `app/dnc/admin/internal-dnc/page.tsx`**
```tsx
import { PermissionGate } from '@/components/permissions/PermissionGate';

// In your table row:
<td className="flex gap-2">
  <PermissionGate module="dnc_entries" action="update">
    <button onClick={() => handleEdit(entry.id)}>
      Edit
    </button>
  </PermissionGate>
  
  <PermissionGate module="dnc_entries" action="delete">
    <button onClick={() => handleDelete(entry.id)} className="text-red-600">
      Delete
    </button>
  </PermissionGate>
</td>
```

#### Example: Agent My Entries Actions

**File: `app/dnc/agent/my-entries/page.tsx`**
```tsx
import { PermissionGate } from '@/components/permissions/PermissionGate';

// In your actions dropdown:
<PermissionGate module="dnc_entries" action="update">
  <button onClick={() => handleEdit(entry.id)}>
    <Edit className="h-4 w-4" />
    Edit Entry
  </button>
</PermissionGate>

<PermissionGate module="dnc_entries" action="delete">
  <button onClick={() => handleDelete(entry.id)}>
    <Trash2 className="h-4 w-4" />
    Delete
  </button>
</PermissionGate>
```

### Step 4: Protect Toolbar Buttons

#### Example: Admin Internal DNC Page

**File: `app/dnc/admin/internal-dnc/page.tsx`**
```tsx
import { PermissionGate } from '@/components/permissions/PermissionGate';

<div className="flex gap-3">
  <PermissionGate module="dnc_entries" action="create">
    <Button onClick={handleAddEntry}>
      <Plus className="h-4 w-4 mr-2" />
      Add Entry
    </Button>
  </PermissionGate>
  
  <PermissionGate module="dnc_entries" action="bulk_import">
    <Button variant="outline" onClick={handleBulkImport}>
      <Upload className="h-4 w-4 mr-2" />
      Bulk Import
    </Button>
  </PermissionGate>
  
  <PermissionGate module="dnc_entries" action="export">
    <Button variant="outline" onClick={handleExport}>
      <Download className="h-4 w-4 mr-2" />
      Export
    </Button>
  </PermissionGate>
</div>
```

### Step 5: Programmatic Permission Checks

Use the `usePermissions` hook for conditional logic:

```tsx
import { usePermissions } from '@/contexts/PermissionContext';

export function MyComponent() {
  const { hasPermission, hasAnyPermission } = usePermissions();

  const handleAction = async () => {
    if (!hasPermission('dnc_entries', 'delete')) {
      toast.error('You do not have permission to delete entries');
      return;
    }
    
    // Proceed with deletion
    await deleteEntry(id);
  };

  // Conditional rendering in JSX
  return (
    <div>
      {hasPermission('dnc_entries', 'create') && (
        <button onClick={handleCreate}>Create Entry</button>
      )}
    </div>
  );
}
```

### Step 6: Add Permission Management Link

#### For Admin Agents Page

**File: `app/dnc/admin/agents/page.tsx`**
```tsx
import Link from 'next/link';
import { Shield } from 'lucide-react';

// In your agents table actions:
<Link 
  href={`/dnc/admin/permissions/manage/${agent.id}`}
  className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
>
  <Shield className="h-4 w-4" />
  Manage Permissions
</Link>
```

## API Integration Points

### On Login Success

The `PermissionContext` automatically fetches permissions on mount. Permissions are also cached in localStorage for faster subsequent loads.

**Automatic Fetch:**
```tsx
// In PermissionContext.tsx - already implemented
useEffect(() => {
  fetchPermissions(); // Calls /auth/me/permissions
}, []);
```

### Manual Permission Refresh

If an admin updates a user's permissions, refresh them:

```tsx
import { usePermissions } from '@/contexts/PermissionContext';

export function SomeAdminComponent() {
  const { refreshPermissions } = usePermissions();

  const handlePermissionsUpdated = async () => {
    await permissionService.updateUserPermissions(userId, permissions);
    toast.success('Permissions updated!');
    
    // If updating current user, refresh their permissions
    if (userId === currentUser.id) {
      await refreshPermissions();
    }
  };
}
```

## Permission Modules Reference

| Module Code | Use Cases |
|-------------|-----------|
| `dnc_entries` | DNC entry CRUD operations, bulk import, export |
| `dnc_agents` | Agent management, bulk import, profile viewing |
| `dnc_compliance` | Compliance terms, audit logs |
| `dnc_verification` | Phone number verification |
| `dnc_dashboard` | Dashboard viewing, analytics, reports |
| `dnc_activity` | Activity logs, filtering |
| `dnc_federal_registry` | Federal registry sync |
| `dnc_internal_registry` | Internal registry management |

## Common Permission Patterns

### 1. CRUD Operations

```tsx
// List/Read
<PermissionGate module="dnc_entries" action="read">
  <EntriesList />
</PermissionGate>

// Create
<PermissionGate module="dnc_entries" action="create">
  <Button onClick={handleCreate}>Add Entry</Button>
</PermissionGate>

// Update
<PermissionGate module="dnc_entries" action="update">
  <Button onClick={handleEdit}>Edit</Button>
</PermissionGate>

// Delete
<PermissionGate module="dnc_entries" action="delete">
  <Button onClick={handleDelete}>Delete</Button>
</PermissionGate>
```

### 2. Bulk Operations

```tsx
<PermissionGate module="dnc_entries" action="bulk_import">
  <BulkImportButton />
</PermissionGate>

<PermissionGate module="dnc_agents" action="bulk_import">
  <AgentBulkImportButton />
</PermissionGate>
```

### 3. Export/Download

```tsx
<PermissionGate module="dnc_entries" action="export">
  <ExportButton />
</PermissionGate>

<PermissionGate module="dnc_activity" action="export">
  <ExportActivityButton />
</PermissionGate>
```

### 4. View Filtering (Own vs All)

```tsx
const { hasPermission } = usePermissions();

// Fetch based on permission
const fetchEntries = async () => {
  const canViewAll = hasPermission('dnc_entries', 'view_all');
  
  if (canViewAll) {
    return api.get('/entries'); // All entries
  } else {
    return api.get('/entries/my'); // Only own entries
  }
};
```

### 5. Multiple Permissions (Any)

```tsx
// Show if user has ANY of these permissions
<AnyPermissionGate 
  module="dnc_entries" 
  actions={["create", "update", "delete"]}
>
  <EntriesManagementSection />
</AnyPermissionGate>
```

### 6. Multiple Permissions (All)

```tsx
// Show only if user has ALL of these permissions
<AllPermissionsGate 
  module="dnc_entries" 
  actions={["delete", "bulk_import"]}
>
  <DangerousOperationsSection />
</AllPermissionsGate>
```

## Testing Permissions

### Test with Different Roles

1. **Login as Organization Admin** - Should see all features
2. **Login as Sub-Admin** - Should see limited features based on custom permissions
3. **Login as Agent** - Should only see own entries and limited operations

### Permission Management Flow

1. Admin goes to `/dnc/admin/agents`
2. Clicks "Manage Permissions" for a user
3. Navigates to `/dnc/admin/permissions/manage/{userId}`
4. Toggles permissions on/off
5. Clicks "Save Changes"
6. User's permissions are updated via API
7. User must refresh or re-login to see changes

## Security Notes

1. **Client-side checks are for UX only** - Always validate permissions server-side
2. **Permissions are cached** - Call `refreshPermissions()` after admin updates
3. **Cleared on logout** - Permissions are automatically cleared with auth data
4. **API validates** - Server must check permissions before executing operations

## Troubleshooting

### Permissions not loading

```tsx
// Check in browser console:
localStorage.getItem('user_permissions');
localStorage.getItem('access_token');

// Force refresh:
const { refreshPermissions } = usePermissions();
await refreshPermissions();
```

### Component not hiding with PermissionGate

```tsx
// Make sure module and action codes match exactly:
<PermissionGate 
  module="dnc_entries"  // Must match API module_code
  action="delete"       // Must match API permission code
>
  <DeleteButton />
</PermissionGate>
```

### Permission changes not reflecting

```tsx
// After updating permissions via admin panel:
const { refreshPermissions } = usePermissions();
await refreshPermissions();

// Or ask user to re-login
```

## Migration Checklist

- [ ] Review all existing components for permission-protected features
- [ ] Replace sidebars with permission-aware versions
- [ ] Add PermissionGate to all CRUD buttons
- [ ] Add PermissionGate to all bulk operation buttons
- [ ] Add PermissionGate to all export/download buttons
- [ ] Update API calls to check permissions before execution
- [ ] Test with different role types
- [ ] Add permission management links to admin pages
- [ ] Update documentation for team

## Next Steps

1. **Gradual Migration**: Start with one page (e.g., Internal DNC) and add permissions
2. **Test Thoroughly**: Login as different roles and verify correct features show/hide
3. **Update Server**: Ensure backend validates permissions on all API endpoints
4. **Train Team**: Show admins how to manage permissions
5. **Monitor**: Check logs for permission denied errors

## Support

For permission-related issues:
1. Check browser console for errors
2. Verify user has correct role assigned
3. Check if permissions are cached in localStorage
4. Call `/auth/me/permissions` to see current permissions
5. Verify API endpoint responses match expected structure
