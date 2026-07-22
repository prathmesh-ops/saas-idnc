# Agent Permission System Implementation Guide

## Overview
This guide explains how agent permissions are managed and enforced throughout the agent application.

## Permission Structure in localStorage

The agent's permissions are stored in `localStorage` under the key `user_permissions`:

```json
{
  "dnc_entries": {
    "read": false,
    "create": false,
    "update": false,
    "delete": false,
    "bulk_import": false,
    "export": false,
    "view_all": false,
    "view_own_only": false
  },
  "dnc_agents": {
    "read": false,
    "create": false,
    "update": false,
    "delete": false,
    "activate": false,
    "deactivate": false,
    "reset_password": false,
    "bulk_import": false,
    "export": false,
    "view_own_profile": false
  },
  "dnc_compliance": {
    "read": false,
    "create": false,
    "update": false,
    "delete": false,
    "manage_terms": false,
    "view_audit_logs": false,
    "accept_terms": false
  },
  "dnc_verification": {
    "verify": false,
    "bulk_verify": false,
    "view_verification_history": false,
    "view_own_only": false
  },
  "dnc_dashboard": {
    "view": false,
    "view_analytics": false,
    "view_reports": false,
    "export_reports": false,
    "view_own_stats": false
  },
  "dnc_activity": {
    "view": false,
    "export": false,
    "filter_by_user": false,
    "filter_by_date": false,
    "view_own_activity": false
  },
  "dnc_federal_registry": {
    "sync": false,
    "view_sync_status": false,
    "manage_sync_settings": false
  },
  "dnc_internal_registry": {
    "manage": false,
    "bulk_operations": false,
    "export": false,
    "import": false,
    "view": false
  }
}
```

## Agent Application Routes & Required Permissions

| Route | Required Module | Required Permission | Description |
|-------|----------------|-------------------|-------------|
| `/dnc/agent/dashboard` | `dnc_dashboard` | `view_own_stats` | Agent dashboard with personal stats |
| `/dnc/agent/verify` | `dnc_verification` | `verify` | Verify phone numbers against DNC |
| `/dnc/agent/add-entry` | `dnc_entries` | `create` | Add new DNC entry |
| `/dnc/agent/my-entries` | `dnc_entries` | `view_own_only` | View agent's own entries |
| `/dnc/agent/profile` | `dnc_agents` | `view_own_profile` | View and edit own profile |
| `/dnc/agent/settings` | None | None | Settings (always accessible) |

## Implementation Components

### 1. PermissionContext (`contexts/PermissionContext.tsx`)

The permission context provides:
- `hasPermission(module, permission)` - Check if user has specific permission
- `hasAnyPermission(module, permissions)` - Check if user has any of the listed permissions
- `hasAllPermissions(module, permissions)` - Check if user has all listed permissions
- `permissions` - Full permissions object
- `loading` - Loading state

### 2. AgentSidebar (`components/agent/AgentSidebar.tsx`)

**Updated to:**
- Import `usePermissions` hook
- Add `requiredPermission` to each menu item
- Filter menu items based on permissions
- Show "No menu items available" message when agent has no permissions

### 3. Page-Level Permission Checks

Each agent page should implement permission checks:

```typescript
"use client";

import { usePermissions } from "@/contexts/PermissionContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MyEntriesPage() {
  const { hasPermission, loading } = usePermissions();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !hasPermission("dnc_entries", "view_own_only")) {
      router.push("/dnc/agent/no-access");
    }
  }, [loading, hasPermission, router]);

  if (loading) {
    return <div>Loading permissions...</div>;
  }

  if (!hasPermission("dnc_entries", "view_own_only")) {
    return null;
  }

  return (
    // Page content
  );
}
```

## When Agent Has No Permissions (All False)

### Expected Behavior:
1. **Sidebar**: Shows only "Settings" menu item with message: "No menu items available. Please contact your administrator to grant permissions."
2. **Dashboard Redirect**: Agent is redirected to `/dnc/agent/no-access` page
3. **Direct Access**: Any attempt to access protected pages redirects to no-access page

### No Access Page (`/dnc/agent/no-access`)

A dedicated page that shows:
- Clear message about lack of permissions
- Instructions to contact administrator
- Link to settings page
- Support contact information

## Permission Grant Workflow

### Admin Flow:
1. Admin navigates to **Agents** page
2. Clicks **Manage Permissions** for an agent
3. Sees permission modules with checkboxes (all unchecked if no permissions)
4. Enables required permissions:
   - `dnc_dashboard.view_own_stats` - To see dashboard
   - `dnc_entries.create` - To add entries
   - `dnc_entries.view_own_only` - To view their entries
   - `dnc_verification.verify` - To verify phone numbers
   - `dnc_agents.view_own_profile` - To view/edit profile
5. Clicks **Save Changes**
6. Agent's permissions updated in database and localStorage

### Agent Flow:
1. Agent logs in
2. Permissions fetched from API and stored in localStorage
3. If no permissions: Redirected to no-access page
4. If permissions exist: Sidebar shows accessible menu items
5. Can only access pages for which they have permissions

## Permission Enforcement Levels

### 1. UI Level (Sidebar)
- Menu items filtered based on permissions
- Hidden items cannot be clicked

### 2. Route Level (Page Components)
- Each page checks permissions on mount
- Redirects to no-access if insufficient permissions
- Shows loading state while checking

### 3. Component Level (Feature Flags)
```typescript
{hasPermission("dnc_entries", "update") && (
  <button>Edit Entry</button>
)}

{hasPermission("dnc_entries", "delete") && (
  <button>Delete Entry</button>
)}
```

### 4. API Level (Backend)
- API endpoints verify permissions
- Return 403 Forbidden if unauthorized
- Log permission violations for audit

## Testing Permissions

### Test Case 1: No Permissions
```javascript
localStorage.setItem('user_permissions', JSON.stringify({
  // All modules with all permissions set to false
}));
```
**Expected**: Agent sees no-access page, only Settings in sidebar

### Test Case 2: View-Only Permissions
```javascript
{
  "dnc_entries": { "view_own_only": true },
  "dnc_dashboard": { "view_own_stats": true }
}
```
**Expected**: Agent can see Dashboard and My Entries, cannot add/edit/delete

### Test Case 3: Full Permissions
```javascript
{
  "dnc_entries": { "create": true, "update": true, "delete": true, "view_own_only": true },
  "dnc_dashboard": { "view_own_stats": true },
  "dnc_verification": { "verify": true },
  "dnc_agents": { "view_own_profile": true }
}
```
**Expected**: Agent has full access to all features

## Debugging Permissions

### Check Current Permissions:
```javascript
// In browser console
const perms = JSON.parse(localStorage.getItem('user_permissions') || '{}');
console.log('Current permissions:', perms);
```

### Check Specific Permission:
```javascript
const perms = JSON.parse(localStorage.getItem('user_permissions') || '{}');
console.log('Can create entries:', perms.dnc_entries?.create);
console.log('Can view dashboard:', perms.dnc_dashboard?.view_own_stats);
```

### Force Refresh Permissions:
```javascript
// Logout and login again to fetch fresh permissions
// Or call the permissions API endpoint directly
```

## Security Considerations

1. **Never trust client-side permissions alone** - Always verify on backend
2. **Permissions are cached** - User must logout/login to refresh
3. **Sensitive operations** - Always require server-side validation
4. **Audit logging** - Log all permission checks and violations
5. **Role defaults** - New agents get role default permissions
6. **Custom permissions** - Can be modified per-agent basis

## Common Issues & Solutions

### Issue: Agent sees menu items they can't access
**Solution**: Clear localStorage and re-login to refresh permissions

### Issue: Permission changes not reflecting
**Solution**: Agent must logout and login again after admin changes permissions

### Issue: All menus showing even with no permissions
**Solution**: Check that PermissionProvider is wrapping the app in layout

### Issue: Permission checks failing
**Solution**: Verify permissions are stored correctly in localStorage format

## Next Steps for Implementation

1. ✅ Update AgentSidebar with permission filtering
2. ⏳ Create `/dnc/agent/no-access` page
3. ⏳ Add permission checks to all agent pages
4. ⏳ Update page components with loading states
5. ⏳ Add permission-based feature flags in components
6. ⏳ Test all permission scenarios
7. ⏳ Document admin permission management workflow
