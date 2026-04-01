# Permission-Based UI Implementation for Admin Pages

## Overview
This document shows how to implement permission-based UI controls for cards, tables, and actions in:
1. Dashboard
2. Agent Management
3. Internal DNC
4. Activity Logs

---

## 1. Dashboard Page (`app/dnc/admin/dashboard/page.tsx`)

### Import Hook
```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
```

### Initialize Hook
```tsx
export default function AdminDashboardPage() {
  const { canAccess } = useAdminPermissions();
  // ... rest of code
}
```

### Permission-Based Stat Cards

```tsx
{/* Stats Grid */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
  {/* Total Agents - Show if user can read agents */}
  {canAccess('dnc_agents', 'read') && (
    <StatCard title="Total Agents" ... />
  )}
  
  {/* IDNC Entries - Show if user can view internal registry */}
  {canAccess('dnc_internal_registry', 'view') && (
    <StatCard title="IDNC Entries" ... />
  )}
  
  {/* Today's Active Agents - Show if user can view activity */}
  {canAccess('dnc_activity', 'view') && (
    <StatCard title="Today's Active Agents" ... />
  )}
  
  {/* Compliance Rate - Show if user can view dashboard analytics */}
  {canAccess('dnc_dashboard', 'view_analytics') && (
    <StatCard title="Compliance Rate" ... />
  )}
</div>
```

### Permission-Based Charts

```tsx
{/* Charts Section */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
  {/* DNC Registrations Trend */}
  {canAccess('dnc_dashboard', 'view_reports') && (
    <div className="bg-card border rounded-xl p-6">
      <h3>IDNC Registrations</h3>
      {/* Chart component */}
    </div>
  )}
  
  {/* Agent Activity Trend */}
  {canAccess('dnc_dashboard', 'view_analytics') && (
    <div className="bg-card border rounded-xl p-6">
      <h3>Top 5 Agent Performance</h3>
      {/* Chart component */}
    </div>
  )}
</div>
```

### Permission-Based Tables

```tsx
{/* Top Agent Performance Table */}
{canAccess('dnc_agents', 'read') && agentPerformance?.length > 0 && (
  <div className="mt-6 bg-card border rounded-2xl p-6">
    <h3>Top Agent Performance</h3>
    <table className="w-full">
      {/* Table content */}
    </table>
  </div>
)}

{/* Recent Activity Table */}
{canAccess('dnc_activity', 'view') && recentActivity?.length > 0 && (
  <div className="mt-6 bg-card border rounded-2xl p-6">
    <h3>Recent Activity</h3>
    <table className="w-full">
      {/* Activity rows */}
    </table>
  </div>
)}
```

---

## 2. Agent Management Page (`app/dnc/admin/agents/page.tsx`)

### Import and Initialize
```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export default function AgentsPage() {
  const { canAccess } = useAdminPermissions();
}
```

### Permission-Based Actions

```tsx
{/* Header Actions */}
<div className="flex gap-3">
  {/* Create Agent Button */}
  {canAccess('dnc_agents', 'create') && (
    <Button onClick={handleCreate}>
      <UserPlus className="h-4 w-4" />
      Add Agent
    </Button>
  )}
  
  {/* Bulk Import Button */}
  {canAccess('dnc_agents', 'bulk_import') && (
    <Button onClick={handleBulkImport}>
      <Upload className="h-4 w-4" />
      Bulk Import
    </Button>
  )}
  
  {/* Export Button */}
  {canAccess('dnc_agents', 'export') && (
    <Button onClick={handleExport}>
      <Download className="h-4 w-4" />
      Export
    </Button>
  )}
</div>
```

### Permission-Based Table Actions

```tsx
{/* Agent Table Row Actions */}
<td className="px-6 py-4">
  <div className="flex items-center gap-2">
    {/* View Details */}
    {canAccess('dnc_agents', 'read') && (
      <Button onClick={() => handleView(agent.id)}>
        <Eye className="h-4 w-4" />
      </Button>
    )}
    
    {/* Edit Agent */}
    {canAccess('dnc_agents', 'update') && (
      <Button onClick={() => handleEdit(agent.id)}>
        <Edit className="h-4 w-4" />
      </Button>
    )}
    
    {/* Delete Agent */}
    {canAccess('dnc_agents', 'delete') && (
      <Button onClick={() => handleDelete(agent.id)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    )}
    
    {/* Activate/Deactivate */}
    {agent.is_active ? (
      canAccess('dnc_agents', 'deactivate') && (
        <Button onClick={() => handleDeactivate(agent.id)}>
          Deactivate
        </Button>
      )
    ) : (
      canAccess('dnc_agents', 'activate') && (
        <Button onClick={() => handleActivate(agent.id)}>
          Activate
        </Button>
      )
    )}
    
    {/* Reset Password */}
    {canAccess('dnc_agents', 'reset_password') && (
      <Button onClick={() => handleResetPassword(agent.id)}>
        Reset Password
      </Button>
    )}
  </div>
</td>
```

### Permission-Based Stats Cards

```tsx
{/* Agent Stats */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  {canAccess('dnc_agents', 'read') && (
    <>
      <StatCard title="Total Agents" value={stats.total} />
      <StatCard title="Active Agents" value={stats.active} />
      <StatCard title="Inactive Agents" value={stats.inactive} />
    </>
  )}
</div>
```

---

## 3. Internal DNC Page (`app/dnc/admin/internal-dnc/page.tsx`)

### Import and Initialize
```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export default function InternalDNCPage() {
  const { canAccess } = useAdminPermissions();
}
```

### Permission-Based Actions

```tsx
{/* Header Actions */}
<div className="flex gap-3">
  {/* Add Entry Button */}
  {canAccess('dnc_internal_registry', 'import') && (
    <Button onClick={handleAddEntry}>
      <Plus className="h-4 w-4" />
      Add Entry
    </Button>
  )}
  
  {/* Bulk Upload Button */}
  {canAccess('dnc_internal_registry', 'bulk_operations') && (
    <Button onClick={handleBulkUpload}>
      <Upload className="h-4 w-4" />
      Bulk Upload
    </Button>
  )}
  
  {/* Export Button */}
  {canAccess('dnc_internal_registry', 'export') && (
    <Button onClick={handleExport}>
      <Download className="h-4 w-4" />
      Export
    </Button>
  )}
</div>
```

### Permission-Based Table

```tsx
{/* DNC Entries Table */}
{canAccess('dnc_internal_registry', 'view') && (
  <div className="bg-white rounded-lg shadow">
    <table className="w-full">
      <thead>
        <tr>
          <th>Phone Number</th>
          <th>Status</th>
          <th>Agent</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {entries.map(entry => (
          <tr key={entry.id}>
            <td>{entry.phone_number}</td>
            <td>{entry.status}</td>
            <td>{entry.agent_name}</td>
            <td>{entry.created_at}</td>
            <td>
              {/* Edit Entry */}
              {canAccess('dnc_internal_registry', 'manage') && (
                <Button onClick={() => handleEdit(entry.id)}>
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              
              {/* Delete Entry */}
              {canAccess('dnc_internal_registry', 'manage') && (
                <Button onClick={() => handleDelete(entry.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
```

### Permission-Based Stats

```tsx
{/* DNC Stats */}
<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
  {canAccess('dnc_internal_registry', 'view') && (
    <>
      <StatCard title="Total Entries" value={stats.total} />
      <StatCard title="Active" value={stats.active} />
      <StatCard title="Inactive" value={stats.inactive} />
      <StatCard title="This Month" value={stats.thisMonth} />
    </>
  )}
</div>
```

---

## 4. Activity Logs Page (`app/dnc/admin/activity/page.tsx`)

### Import and Initialize
```tsx
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

export default function ActivityLogsPage() {
  const { canAccess } = useAdminPermissions();
}
```

### Permission-Based Actions

```tsx
{/* Header Actions */}
<div className="flex gap-3">
  {/* Export Button */}
  {canAccess('dnc_activity', 'export') && (
    <Button onClick={handleExport}>
      <Download className="h-4 w-4" />
      Export Logs
    </Button>
  )}
</div>
```

### Permission-Based Filters

```tsx
{/* Filter by User */}
{canAccess('dnc_activity', 'filter_by_user') && (
  <Select value={selectedUser} onValueChange={setSelectedUser}>
    <SelectTrigger>
      <SelectValue placeholder="Filter by user" />
    </SelectTrigger>
    <SelectContent>
      {users.map(user => (
        <SelectItem key={user.id} value={user.id}>
          {user.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)}

{/* Filter by Date */}
{canAccess('dnc_activity', 'filter_by_date') && (
  <div className="flex gap-2">
    <input
      type="date"
      value={startDate}
      onChange={(e) => setStartDate(e.target.value)}
    />
    <input
      type="date"
      value={endDate}
      onChange={(e) => setEndDate(e.target.value)}
    />
  </div>
)}
```

### Permission-Based Activity Table

```tsx
{/* Activity Logs Table */}
{canAccess('dnc_activity', 'view') && (
  <div className="bg-white rounded-lg shadow">
    <table className="w-full">
      <thead>
        <tr>
          <th>Time</th>
          <th>User</th>
          <th>Action</th>
          <th>Module</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>
        {activities.map(activity => (
          <tr key={activity.id}>
            <td>{formatTimestamp(activity.timestamp)}</td>
            <td>{activity.user_name}</td>
            <td>
              <span className={`badge ${getActivityBadge(activity.type)}`}>
                {activity.type}
              </span>
            </td>
            <td>{activity.module}</td>
            <td>{activity.message}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
```

---

## Permission Mapping Reference

Based on Organization Sub-Admin permissions:

### Dashboard Permissions
- `dnc_dashboard.view` - View dashboard (always available)
- `dnc_dashboard.view_analytics` - View analytics charts
- `dnc_dashboard.view_reports` - View report charts
- `dnc_dashboard.export_reports` - Export reports

### Agent Management Permissions
- `dnc_agents.read` - View agents list/stats
- `dnc_agents.create` - Create new agents
- `dnc_agents.update` - Edit existing agents
- `dnc_agents.delete` - Delete agents
- `dnc_agents.activate` - Activate agents
- `dnc_agents.deactivate` - Deactivate agents
- `dnc_agents.reset_password` - Reset agent passwords
- `dnc_agents.bulk_import` - Bulk import agents
- `dnc_agents.export` - Export agent data

### Internal DNC Permissions
- `dnc_internal_registry.view` - View DNC entries
- `dnc_internal_registry.manage` - Add/Edit/Delete entries
- `dnc_internal_registry.bulk_operations` - Bulk upload/operations
- `dnc_internal_registry.export` - Export DNC data
- `dnc_internal_registry.import` - Import DNC data

### Activity Logs Permissions
- `dnc_activity.view` - View activity logs
- `dnc_activity.export` - Export activity logs
- `dnc_activity.filter_by_user` - Filter logs by user
- `dnc_activity.filter_by_date` - Filter logs by date
- `dnc_activity.view_own_activity` - View only own activity

---

## Implementation Checklist

### For Each Page:

1. ✅ Import `useAdminPermissions` hook
2. ✅ Initialize hook: `const { canAccess } = useAdminPermissions();`
3. ✅ Wrap stat cards with permission checks
4. ✅ Wrap action buttons with permission checks
5. ✅ Wrap tables/charts with permission checks
6. ✅ Wrap table row actions with permission checks
7. ✅ Test with Organization Sub-Admin permissions
8. ✅ Test with Organization Admin (should see everything)

---

## Testing Scenarios

### Organization Sub-Admin
With provided permissions, should see:
- ✅ Dashboard: All stats, charts, and tables
- ✅ Agent Management: All features
- ✅ Internal DNC: All features
- ✅ Activity Logs: All features
- ❌ Role Management: Hidden (no permission)
- ❌ Compliance: Hidden (no permission)
- ❌ Settings: Hidden (no permission)

### Organization Admin
- ✅ All features visible regardless of permissions

---

## Summary

This implementation ensures:
1. **Cards** show only if user has view permissions
2. **Tables** render only if user has read permissions
3. **Action Buttons** appear only if user has specific action permissions
4. **Charts/Analytics** visible only with analytics permissions
5. **Export/Import** buttons shown only with export/import permissions
6. **Organization Admin** bypasses all checks
7. **Organization Sub-Admin** access based on their permissions
