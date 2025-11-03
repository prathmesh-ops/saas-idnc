# Organizations API Integration with Redux

## Overview
This document describes the integration of the Organizations API with Redux state management in the admin dashboard.

## API Endpoints

### Base URL
```
https://api-idnc.onpointsoft.com/api/v1/organizations
```

### Endpoints

1. **GET /api/v1/organizations** - Fetch all organizations
   - Query params: `page`, `limit`
   - Response: List of organizations with pagination

2. **GET /api/v1/organizations/:id** - Fetch single organization
   - Response: Organization details

3. **POST /api/v1/organizations** - Create new organization
   - Requires: Authorization Bearer token
   - Body: Organization data + admin details

4. **PATCH /api/v1/organizations/:id** - Update organization
   - Requires: Authorization Bearer token
   - Body: Partial organization data

5. **DELETE /api/v1/organizations/:id** - Delete organization
   - Requires: Authorization Bearer token

## Redux Implementation

### Files Created

1. **store/actions/organizationActions.ts**
   - Action types and creators
   - Async thunk actions for API calls
   - TypeScript interfaces for Organization data

2. **store/reducers/organizationReducer.ts**
   - Reducer handling all organization state
   - Separate loading/error states for each operation

3. **services/organizationService.ts**
   - Service layer for API calls
   - Clean separation of concerns

### State Structure

```typescript
{
  organizations: Organization[],
  currentOrganization: Organization | null,
  pagination: {
    page: number,
    limit: number,
    totalRecords: number,
    totalPages: number
  },
  loading: boolean,
  error: string | null,
  createLoading: boolean,
  createError: string | null,
  updateLoading: boolean,
  updateError: string | null,
  deleteLoading: boolean,
  deleteError: string | null
}
```

## Dashboard Integration

### Admin Dashboard (`app/admin/dashboard/page.tsx`)

**Features:**
- ✅ Fetches organizations on mount
- ✅ Displays real-time metrics (total orgs, agents, IDNC numbers)
- ✅ Shows organizations list with status badges
- ✅ Loading states with spinner
- ✅ Error handling
- ✅ Slide-out panel for full organizations list
- ✅ Click to view organization details

**Metrics Displayed:**
1. Total Organizations - from pagination.totalRecords
2. Total Agents - sum of all agents_count
3. IDNC Numbers - sum of all idnc_numbers_count
4. Active Orgs - count of organizations with status="active"

**Organization Card Shows:**
- Organization name
- Custom domain
- Agents count
- IDNC numbers count
- Status badge (active/pending_activation/suspended)

## Usage Example

### Fetch Organizations
```typescript
import { useDispatch, useSelector } from "react-redux";
import { fetchOrganizations } from "@/store/actions/organizationActions";
import { RootState, AppDispatch } from "@/store";

const dispatch = useDispatch<AppDispatch>();
const { organizations, loading, error } = useSelector(
  (state: RootState) => state.organizations
);

useEffect(() => {
  dispatch(fetchOrganizations(1, 10));
}, [dispatch]);
```

### Create Organization
```typescript
import { createOrganization } from "@/store/actions/organizationActions";

const handleCreate = async () => {
  try {
    await dispatch(createOrganization({
      organizationName: "Acme Corp",
      subdomain: "acme",
      customDomain: "acme.com",
      contactNumber: "1234567890",
      address: "123 Main St",
      country: "USA",
      timezone: "America/New_York",
      logoUrl: "https://example.com/logo.png",
      primaryColor: "#007bff",
      secondaryColor: "#6c757d",
      faviconUrl: "https://example.com/favicon.ico",
      tagline: "Your trusted partner",
      description: "Full description",
      subscriptionPlanId: 2,
      adminName: "John Doe",
      adminEmail: "admin@acme.com"
    }));
    // Success handling
  } catch (error) {
    // Error handling
  }
};
```

### Update Organization
```typescript
import { updateOrganization } from "@/store/actions/organizationActions";

const handleUpdate = async (id: string) => {
  try {
    await dispatch(updateOrganization(id, {
      organizationName: "Updated Name",
      status: "active"
    }));
    // Success handling
  } catch (error) {
    // Error handling
  }
};
```

## Organization Data Model

```typescript
interface Organization {
  id: string;
  organization_name: string;
  organization_id: string;
  subdomain: string;
  custom_domain: string;
  contact_number: string;
  address: string;
  country: string;
  timezone: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  favicon_url: string | null;
  status: "active" | "pending_activation" | "suspended" | "inactive";
  subscription_plan_id: string;
  trial_ends_at: string | null;
  subscription_starts_at: string | null;
  subscription_ends_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  tagline: string | null;
  description: string | null;
  plan_name?: string;
  plan_code?: string;
  agents_count?: number;
  idnc_numbers_count?: number;
}
```

## Status Badges

Organizations have different statuses with color-coded badges:
- **active** - Green badge (bg-success/10 text-success)
- **pending_activation** - Yellow badge (bg-warning/10 text-warning)
- **suspended** - Gray badge (bg-muted text-muted-foreground)
- **inactive** - Gray badge (bg-muted text-muted-foreground)

## Next Steps

1. **Create Organization Form** - Build a form component for creating new organizations
2. **Edit Organization** - Add edit functionality with form
3. **Organization Details Page** - Create detailed view at `/admin/organizations/:id`
4. **Delete Confirmation** - Add delete functionality with confirmation modal
5. **Search & Filter** - Add search and filter capabilities
6. **Pagination Controls** - Add pagination UI for navigating through organizations
7. **Bulk Actions** - Add ability to perform bulk operations

## Testing

To test the integration:

1. Login as super admin
2. Navigate to `/admin/dashboard`
3. View organizations list
4. Click "View All" to see slide-out panel
5. Click on an organization to view details

## Authentication

All API calls (except GET /organizations) require authentication:
- Access token is automatically added by axios interceptor
- Token refresh is handled automatically
- Redirects to login on auth failure

## Error Handling

- Network errors are caught and displayed
- Loading states prevent duplicate requests
- Error messages are user-friendly
- Failed requests don't break the UI
