# Super Admin Panel Documentation

## Overview

The Super Admin Panel is a comprehensive administrative interface for managing multi-tenant SaaS operations. Built with Next.js, React, Redux (classic), and TailwindCSS with full theme support.

## Architecture

### Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│                     TopNavbar                           │
│  [Logo] [Search]        [Notifications] [Profile ▼]    │
└─────────────────────────────────────────────────────────┘
┌──────────┬──────────────────────────────────────────────┐
│          │                                              │
│ Sidebar  │            Page Content                      │
│          │                                              │
│ • Dash   │  [Metrics] [Tables] [Charts]                │
│ • Orgs   │                                              │
│ • Roles  │  [Slide-out Panels]                         │
│ • Logs   │                                              │
│          │                                              │
└──────────┴──────────────────────────────────────────────┘
```

## Components

### 1. Sidebar (`components/admin/Sidebar.tsx`)

**Features:**
- Fixed left sidebar (64 width)
- Tenant-aware branding
- Active route highlighting
- Navigation links:
  - Dashboard
  - Organization Management
  - Role Management
  - Activity Logs

**Theme Integration:**
```tsx
// Uses theme tokens
className="bg-card border-border text-foreground"
className="bg-primary text-primary-foreground" // Active state
```

### 2. TopNavbar (`components/admin/TopNavbar.tsx`)

**Features:**
- Fixed top bar (16 height)
- User profile dropdown with:
  - User name and email
  - Settings link
  - Sign Out action
- Notifications dropdown with:
  - Tenant-scoped notifications
  - Role-scoped filtering
  - Unread indicator badge

**Redux Integration:**
```tsx
const { user } = useSelector((state: RootState) => state.auth);
const dispatch = useDispatch();

const handleLogout = () => {
  dispatch(logout());
  window.location.href = "/login";
};
```

### 3. SlideOutPanel (`components/admin/SlideOutPanel.tsx`)

**Reusable Component:**
```tsx
<SlideOutPanel
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Panel Title"
  width="md" // sm | md | lg
>
  {/* Content */}
</SlideOutPanel>
```

**Features:**
- Backdrop overlay
- Smooth slide animation
- Responsive widths
- Theme-aware styling

## Pages

### 1. Dashboard (`app/admin/dashboard/page.tsx`)

**Metrics Cards:**
- Total Organizations (with growth %)
- Active Users (with growth %)
- Daily Activity (with growth %)
- Growth Rate (with growth %)

**Click Behavior:**
- Clicking any metric opens slide-out panel
- Shows detailed list of organizations

**Sections:**
- **Top Organizations by Activity**
  - Organization name and domain
  - User count
  - Activity count
  - "View All" button → Opens slide-out panel

- **Recent Activity**
  - User name
  - Action performed
  - Target entity
  - Timestamp

**Redux Usage:**
```tsx
// Future integration
const { organizations } = useSelector((state: RootState) => state.admin);
dispatch(setOrganizations(data));
```

### 2. Organization Management (`app/admin/organizations/page.tsx`)

**Summary Cards:**
- Total Organizations
- Active Organizations
- Total Agents
- Total IDNC Numbers

**Table Columns:**
- Organization (name)
- Domain
- Status (active/inactive/suspended)
- Agents (count)
- IDNC Numbers (count)
- Created (date)
- Actions (dropdown)

**Actions Dropdown:**
1. **View Details** - Opens slide-out with full org info
2. **Settings** - Organization configuration
3. **Invite Admin** - Send admin invitation
4. **Edit Organization** - Modify org details
5. **Delete Organization** - Remove organization (destructive)

**Add New Organization:**
- Opens slide-out panel
- Form fields:
  - Organization Name
  - Domain
  - Admin Email
  - Initial Agents

**Search & Filter:**
- Real-time search by name or domain
- Status filter (all/active/inactive/suspended)

### 3. Role Management (`app/admin/roles/page.tsx`)

**Role Cards:**
- Role name with icon
- User count
- Description
- Permission chips (only enabled ones shown)
- Edit and Delete buttons

**Permissions:**
- Create Organizations
- Read/View Organizations
- Update Organizations
- Delete Organizations

**Add New Super Admin:**
- Opens slide-out panel
- Form fields:
  - Full Name
  - Email Address
  - Organization Permissions (checkboxes)

**Roles Table:**
- Role Name (with icon)
- Description
- Users (count)
- Permissions (enabled count)
- Actions (Edit/Delete)

**Edit Role:**
- Opens slide-out panel
- Modify role name, description
- Toggle permissions
- Save changes

### 4. Activity Logs (`app/admin/activity/page.tsx`)

**Stats Cards:**
- Total Activities (with % change)
- Active Users (with % change)
- Failed Actions (with % change)
- Success Rate (with % change)

**Activity Chart:**
- Bar chart showing activity over time
- Time filters: Today, Week, Month, Custom Date
- Visual representation with primary color

**Filters:**
- Search (by user, action, target)
- Status filter (All/Success/Failed/Pending)
- Action filter (All/Create/Update/Delete/Login)

**Table Columns:**
- Timestamp
- User (with avatar icon)
- Action
- Target
- Details
- IP Address
- Status (badge with color)

**Export:**
- Export button in header
- Downloads activity logs

## Redux State Management

### Admin State Shape

```typescript
interface AdminState {
  organizations: Organization[];
  roles: Role[];
  activityLogs: ActivityLog[];
  loading: boolean;
  error: string | null;
}
```

### Actions

**Organizations:**
```typescript
dispatch(setOrganizations(orgs));
dispatch(addOrganization(org));
dispatch(updateOrganization(org));
dispatch(deleteOrganization(id));
```

**Roles:**
```typescript
dispatch(setRoles(roles));
dispatch(addRole(role));
dispatch(updateRole(role));
dispatch(deleteRole(id));
```

**Activity Logs:**
```typescript
dispatch(setActivityLogs(logs));
```

### Tenant Isolation

All admin data MUST be scoped by tenant_id:

```typescript
interface Organization {
  id: number;
  name: string;
  domain: string;
  tenant_id: string; // ← Required
  // ... other fields
}
```

## Theme Integration

### All Components Use Theme Tokens

```tsx
// ✅ CORRECT
<div className="bg-background text-foreground border-border">
<Button className="bg-primary text-primary-foreground">
<Card className="bg-card border-border">

// ❌ WRONG
<div className="bg-white text-black border-gray-200">
<Button className="bg-blue-500 text-white">
```

### Status Colors

```tsx
// Success
className="bg-success/10 text-success"

// Error/Destructive
className="bg-destructive/10 text-destructive"

// Warning
className="bg-warning/10 text-warning"

// Muted
className="bg-muted text-muted-foreground"
```

## Responsive Design

### Breakpoints

- **Mobile** (< 768px): Stacked layout, collapsible sidebar
- **Tablet** (768px - 1024px): 2-column grids
- **Desktop** (> 1024px): Full layout with sidebar

### Grid Patterns

```tsx
// Metrics cards
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

// Content sections
<div className="grid gap-6 lg:grid-cols-2">

// Role cards
<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
```

## Accessibility

### Focus States
- All interactive elements have focus-visible states
- Keyboard navigation supported

### ARIA Labels
```tsx
<button aria-label="Close panel">
<span className="sr-only">Toggle theme</span>
```

### Color Contrast
- All text meets WCAG AA standards
- Status badges have sufficient contrast

## Performance Optimizations

### Client Components
- Only interactive components use "use client"
- Server components for static content

### State Management
- Local state for UI (modals, dropdowns)
- Redux for shared data (organizations, roles)

### Memoization
```tsx
const filteredOrgs = useMemo(() => 
  organizations.filter(org => 
    org.name.includes(searchQuery)
  ), [organizations, searchQuery]
);
```

## Security Considerations

### Tenant Isolation
```typescript
// Always verify tenant_id
if (org.tenant_id !== currentTenant.tenant_id) {
  throw new Error("Unauthorized access");
}
```

### Role-Based Access
```typescript
// Check user permissions before showing actions
if (user.role === "super_admin") {
  // Show delete button
}
```

### Input Validation
- All form inputs validated
- SQL injection prevention
- XSS protection

## API Integration

### Organization API

```typescript
// GET /api/admin/organizations?tenant_id={id}
const response = await fetch(`/api/admin/organizations?tenant_id=${tenantId}`);
const organizations = await response.json();
dispatch(setOrganizations(organizations));

// POST /api/admin/organizations
await fetch('/api/admin/organizations', {
  method: 'POST',
  body: JSON.stringify({ ...orgData, tenant_id: tenantId }),
});
```

### Role API

```typescript
// GET /api/admin/roles?tenant_id={id}
const roles = await fetch(`/api/admin/roles?tenant_id=${tenantId}`);
dispatch(setRoles(await roles.json()));
```

### Activity Logs API

```typescript
// GET /api/admin/activity?tenant_id={id}&from={date}&to={date}
const logs = await fetch(
  `/api/admin/activity?tenant_id=${tenantId}&from=${from}&to=${to}`
);
dispatch(setActivityLogs(await logs.json()));
```

## Usage Examples

### Accessing Admin Panel

```
http://localhost:3000/admin/dashboard
http://localhost:3000/admin/organizations
http://localhost:3000/admin/roles
http://localhost:3000/admin/activity
```

### Using Redux in Components

```tsx
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { addOrganization } from '@/store/actions/adminActions';

function MyComponent() {
  const { organizations, loading } = useSelector(
    (state: RootState) => state.admin
  );
  const dispatch = useDispatch();

  const handleAdd = (org: Organization) => {
    dispatch(addOrganization(org));
  };

  return <div>{/* UI */}</div>;
}
```

### Using Tenant Context

```tsx
import { useTenant } from '@/app/tenant/TenantContext';

function MyComponent() {
  const { tenant } = useTenant();

  return (
    <div>
      <h1>{tenant?.name}</h1>
      <p style={{ color: tenant?.theme.primary }}>Themed text</p>
    </div>
  );
}
```

## Testing

### Component Tests

```typescript
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@/store';
import Dashboard from '@/app/admin/dashboard/page';

test('renders dashboard metrics', () => {
  const store = configureStore();
  render(
    <Provider store={store}>
      <Dashboard />
    </Provider>
  );
  expect(screen.getByText('Total Organizations')).toBeInTheDocument();
});
```

## Troubleshooting

### Sidebar Not Showing
- Check that layout is applied: `app/admin/layout.tsx`
- Verify Tailwind classes are compiled

### Theme Not Applied
- Ensure TenantProvider wraps admin layout
- Check CSS variables in DevTools

### Redux State Not Updating
- Verify action is dispatched
- Check reducer handles action type
- Use Redux DevTools

## Future Enhancements

- [ ] Real-time notifications via WebSocket
- [ ] Advanced filtering and sorting
- [ ] Bulk operations (multi-select)
- [ ] Export to CSV/PDF
- [ ] Audit trail for all actions
- [ ] Role-based UI visibility
- [ ] Custom dashboard widgets
- [ ] Mobile app support

## Resources

- [Next.js App Router](https://nextjs.org/docs/app)
- [Redux Classic](https://redux.js.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
