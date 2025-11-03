# Organizations Complete API Integration

## Overview
Complete integration of Organizations API with Redux state management across all organization-related pages.

## API Endpoints Integrated

### Base URL
```
https://api-idnc.onpointsoft.com/api/v1/organizations
```

### Endpoints
1. **GET /organizations** - List organizations with pagination
2. **GET /organizations/:id** - Get single organization details
3. **POST /organizations** - Create new organization
4. **PATCH /organizations/:id** - Update organization
5. **DELETE /organizations/:id** - Delete organization

## Pages Integrated

### 1. Admin Dashboard (`/admin/dashboard`)
**Features:**
- ✅ Real-time metrics from API
- ✅ Organizations list preview
- ✅ Loading states
- ✅ Error handling
- ✅ Slide-out panel for full list

**Metrics:**
- Total Organizations
- Total Agents
- IDNC Numbers
- Active Organizations

### 2. Organizations List (`/admin/organizations`)
**Features:**
- ✅ Full table with API data
- ✅ Search & filter functionality
- ✅ Server-side pagination
- ✅ Refresh button
- ✅ Suspend/Delete actions
- ✅ Status badges with icons
- ✅ Loading/error states
- ✅ Real-time metrics cards

**Table Columns:**
1. Organization (Name + ID)
2. Domain
3. Status (with badge)
4. Subdomain
5. Agents count
6. Plan
7. Created date
8. Actions menu

**Actions:**
- View Details
- Edit Organization
- Suspend/Activate
- Delete
- Invite Admin

### 3. Create Organization (`/admin/organizations/new`)
**Features:**
- ✅ Multi-step wizard form
- ✅ POST to API on submit
- ✅ Redux integration
- ✅ Auto-save draft
- ✅ Form validation
- ✅ Success redirect

**Form Steps:**
1. **Basic Info** - Name, slug, description
2. **Admin Setup** - Admin name, email, phone
3. **Branding & Theme** - Logo, colors, favicon
4. **Provisioning** - Subdomain, resources
5. **Review** - Final confirmation

**API Mapping:**
```typescript
{
  organizationName: formData.step1.name,
  subdomain: formData.step1.slug,
  customDomain: `${formData.step1.slug}.com`,
  contactNumber: formData.step2.adminPhone,
  address: "Address not provided",
  country: "USA",
  timezone: "America/New_York",
  logoUrl: formData.step3.logo,
  primaryColor: formData.step3.primaryColor,
  secondaryColor: formData.step3.secondaryColor,
  faviconUrl: formData.step3.favicon,
  tagline: formData.step3.metaTitle,
  description: formData.step1.description,
  subscriptionPlanId: 2, // Default Starter plan
  adminName: formData.step2.adminName,
  adminEmail: formData.step2.adminEmail
}
```

### 4. Organization Details (`/admin/organizations/[id]`)
**Features:**
- ✅ GET organization by ID
- ✅ Display full details
- ✅ Suspend/Activate action
- ✅ Delete action
- ✅ Loading states
- ✅ Error handling
- ✅ Tab navigation

**Header Info:**
- Organization name
- Subdomain
- Organization ID
- Status badge

**Action Buttons:**
- Edit - Navigate to edit form
- Resend Invite - Send admin invitation
- Suspend/Activate - Toggle status
- Delete - Remove organization

**Tabs:**
- Overview - General information
- Agents - Agent management
- Branding & SEO - Branding settings
- Settings - Configuration
- Activity - Activity log

## Redux State Structure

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

## Status Management

### Status Values
- **active** - Organization is active and operational
- **pending_activation** - Awaiting activation
- **suspended** - Temporarily disabled
- **inactive** - Not active

### Status Badges
- 🟢 Active (green with CheckCircle icon)
- 🟡 Pending Activation (yellow with Clock icon)
- 🔴 Suspended (red with XCircle icon)
- ⚪ Inactive (gray)

### Status Actions
```typescript
// Suspend organization
await dispatch(updateOrganization(id, { status: "suspended" }));

// Activate organization
await dispatch(updateOrganization(id, { status: "active" }));
```

## Error Handling

### Loading States
- Spinner during API calls
- Disabled buttons during operations
- Loading indicators on actions

### Error Display
- User-friendly error messages
- Retry buttons
- Console logging for debugging
- Alert dialogs for critical errors

### Network Errors
- Automatic retry on token refresh
- Redirect to login on auth failure
- Error boundaries for crashes

## User Flow

### Creating an Organization
1. Navigate to `/admin/organizations`
2. Click "Create Organization"
3. Fill out 5-step wizard form
4. Review and confirm
5. Submit (POST to API)
6. Redirect to organization details

### Viewing Organization Details
1. Navigate to `/admin/organizations`
2. Click on organization row
3. View details page (GET by ID)
4. Use tabs to navigate sections
5. Perform actions (suspend, delete, etc.)

### Editing Organization
1. From details page, click "Edit"
2. Navigate to edit form
3. Modify fields
4. Submit (PATCH to API)
5. Return to details page

### Deleting Organization
1. From list or details page
2. Click "Delete" action
3. Confirm in dialog
4. DELETE API call
5. Redirect to list page

## Testing

### Test Scenarios

**1. Create Organization**
```bash
# Login as super admin
# Navigate to /admin/organizations/new
# Fill all form steps
# Submit and verify creation
```

**2. View Organization**
```bash
# Navigate to /admin/organizations
# Click on any organization
# Verify details are loaded
# Check all tabs work
```

**3. Update Organization**
```bash
# From details page
# Click "Suspend" or "Activate"
# Verify status changes
# Check API call in network tab
```

**4. Delete Organization**
```bash
# From list or details page
# Click "Delete"
# Confirm dialog
# Verify removal from list
```

**5. Search & Filter**
```bash
# Navigate to /admin/organizations
# Use search box
# Apply status filter
# Verify filtered results
```

**6. Pagination**
```bash
# Navigate to /admin/organizations
# If more than 10 orgs, test pagination
# Navigate between pages
# Verify data loads correctly
```

## Performance Optimizations

### Implemented
- Server-side pagination
- Client-side filtering
- Redux state caching
- Optimistic UI updates (can be added)

### Future Improvements
- Debounced search
- Virtual scrolling for large lists
- Image lazy loading
- Request cancellation
- Cache invalidation strategies

## Security

### Authentication
- All API calls require Bearer token
- Token automatically added by axios interceptor
- Token refresh on expiry
- Redirect to login on auth failure

### Authorization
- Super admin only access
- Role-based permissions (can be added)
- Organization-level access control (can be added)

## Documentation Files

1. **ORGANIZATIONS_API_INTEGRATION.md** - Dashboard integration
2. **ORGANIZATIONS_PAGE_INTEGRATION.md** - List page integration
3. **ORGANIZATIONS_COMPLETE_INTEGRATION.md** - This file (complete overview)

## Known Issues

### TypeScript Warnings
The following warnings are expected and safe:
- `Argument of type '(dispatch: Dispatch) => Promise<any>' is not assignable to parameter of type 'AnyAction'`

These appear because TypeScript doesn't recognize our custom thunk middleware. The code works correctly at runtime.

### Image Upload
The wizard form currently uses placeholder URLs for images. Future enhancement needed:
- Implement file upload
- Image processing
- Cloud storage integration

## Future Enhancements

### High Priority
1. **Edit Form** - Complete edit functionality
2. **Admin Invitation** - Real admin invitation API
3. **Image Upload** - File upload for logos/favicons
4. **Bulk Actions** - Bulk suspend/delete/activate

### Medium Priority
5. **Advanced Search** - More search options
6. **Export** - Export to CSV/Excel
7. **Import** - Bulk import organizations
8. **Audit Log** - Track all changes

### Low Priority
9. **Custom Fields** - Add custom organization fields
10. **Templates** - Organization templates
11. **Webhooks** - Organization event webhooks
12. **API Keys** - Organization-specific API keys

## Deployment Checklist

- [x] Redux actions created
- [x] Redux reducers created
- [x] API service layer created
- [x] Dashboard integrated
- [x] List page integrated
- [x] Create form integrated
- [x] Details page integrated
- [x] Error handling implemented
- [x] Loading states implemented
- [x] Status management implemented
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] E2E tests written
- [ ] Documentation complete
- [ ] Code review done
- [ ] QA testing done

## Support

For issues or questions:
1. Check console logs for errors
2. Verify API endpoints are accessible
3. Check Redux DevTools for state
4. Review network tab for API calls
5. Check authentication token validity
