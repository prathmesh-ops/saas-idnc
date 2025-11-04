# Edit Mode Implementation for Organization Wizard

This document explains the implementation of edit mode functionality for the organization wizard.

## Overview

The organization wizard now supports both **Create** and **Edit** modes:
- **Create Mode**: `/admin/organizations/new` - Creates a new organization
- **Edit Mode**: `/admin/organizations/new?edit={id}` - Edits an existing organization

## Implementation Details

### 1. URL Parameter Detection

```typescript
const editId = searchParams.get("edit");
const isEditMode = !!editId;
```

The wizard detects edit mode by checking for the `edit` query parameter in the URL.

### 2. Fetch Organization Data

When in edit mode, the wizard fetches the organization details:

```typescript
useEffect(() => {
  if (isEditMode && editId) {
    setIsLoadingOrg(true);
    dispatch(fetchOrganization(editId))
      .then(() => setIsLoadingOrg(false))
      .catch((error) => {
        console.error("Failed to fetch organization:", error);
        toast.error("Failed to load organization data");
        setIsLoadingOrg(false);
      });
  }
}, [isEditMode, editId, dispatch]);
```

### 3. Populate Form Data

Once the organization data is loaded, it populates the wizard form:

```typescript
useEffect(() => {
  if (isEditMode && currentOrganization && !isLoadingOrg) {
    const populatedData: WizardFormData = {
      step1: {
        name: currentOrganization.organization_name || "",
        slug: currentOrganization.subdomain || "",
        description: currentOrganization.description || currentOrganization.tagline || "",
      },
      step2: {
        adminName: "Admin User",
        adminEmail: `admin@${currentOrganization.custom_domain}` || "",
        adminPhone: currentOrganization.contact_number || "",
        sendInvite: false,
        inviteExpiry: "24hours",
      },
      step3: {
        logo: currentOrganization.logo_url || null,
        favicon: currentOrganization.favicon_url || null,
        primaryColor: currentOrganization.primary_color || "#3B82F6",
        secondaryColor: currentOrganization.secondary_color || "#10B981",
        metaTitle: currentOrganization.tagline || "",
        metaDescription: currentOrganization.description || "",
        metaKeywords: [],
        ogImage: null,
      },
      step4: {
        subdomainType: "auto",
        resources: ["compliance_templates", "audit_workflows", "rbac_roles", "documentation"],
        agentProvisioning: "manual",
      },
      step5: {
        confirmed: false,
      },
    };
    setFormData(populatedData);
    toast.info("Organization data loaded for editing");
  }
}, [isEditMode, currentOrganization, isLoadingOrg]);
```

### 4. Loading State

While fetching organization data, a loading screen is displayed:

```typescript
if (isLoadingOrg) {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-lg font-medium text-foreground">Loading organization data...</p>
          <p className="text-sm text-muted-foreground">Please wait while we fetch the details</p>
        </div>
      </div>
    </div>
  );
}
```

### 5. Dynamic UI Text

The UI adapts based on the mode:

**Header:**
```typescript
<h1 className="text-3xl font-bold text-foreground">
  {isEditMode ? "Edit Organization" : "Create New Organization"}
</h1>
<p className="text-muted-foreground">
  {isEditMode 
    ? "Update organization details and settings" 
    : "Complete all steps to set up a new organization"}
</p>
```

**Submit Button:**
```typescript
{isEditMode ? "Update Organization" : "Create Organization"}
```

### 6. Submit Handler

The submit handler now supports both create and update operations:

```typescript
const handleSubmit = async () => {
  if (!validateStep(5)) return;

  try {
    const organizationData = {
      organizationName: formData.step1.name,
      subdomain: formData.step1.slug,
      customDomain: `${formData.step1.slug}.com`,
      contactNumber: formData.step2.adminPhone || "0000000000",
      address: "Address not provided",
      country: "USA",
      timezone: "America/New_York",
      logoUrl: formData.step3.logo || "https://example.com/logo.png",
      primaryColor: formData.step3.primaryColor,
      secondaryColor: formData.step3.secondaryColor,
      faviconUrl: formData.step3.favicon || "https://example.com/favicon.ico",
      tagline: formData.step3.metaTitle || "Your trusted partner in compliance",
      description: formData.step1.description || "Full description of the organization",
      subscriptionPlanId: 2,
      adminName: formData.step2.adminName,
      adminEmail: formData.step2.adminEmail,
    };

    if (isEditMode && editId) {
      // Update existing organization
      await dispatch(updateOrganization(editId, organizationData));
      toast.success("Organization updated successfully!");
      router.push(`/admin/organizations/${editId}`);
    } else {
      // Create new organization
      const result = await dispatch(createOrganization(organizationData));
      localStorage.removeItem(DRAFT_KEY);
      toast.success(`Organization created successfully! Invitation sent to ${formData.step2.adminEmail}`);
      if (result?.data?.organization?.id) {
        router.push(`/admin/organizations/${result.data.organization.id}`);
      } else {
        router.push("/admin/organizations");
      }
    }
  } catch (error) {
    console.error(`Error ${isEditMode ? 'updating' : 'creating'} organization:`, error);
    toast.error(error instanceof Error ? error.message : `Failed to ${isEditMode ? 'update' : 'create'} organization`);
  }
};
```

### 7. Draft Management

Draft auto-save is disabled in edit mode to prevent conflicts:

```typescript
useEffect(() => {
  if (!isEditMode) {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      // Load draft logic
    }
  }
}, [isEditMode]);
```

## Toast Notifications

React Toastify is integrated for user feedback:

### Installation
```bash
npm install react-toastify
```

### Configuration
Added to `app/layout.tsx`:

```typescript
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

// In the layout
<ToastContainer
  position="top-right"
  autoClose={3000}
  hideProgressBar={false}
  newestOnTop={false}
  closeOnClick
  rtl={false}
  pauseOnFocusLoss
  draggable
  pauseOnHover
  theme="light"
/>
```

### Usage Examples

```typescript
// Success
toast.success("Organization updated successfully!");

// Error
toast.error("Failed to load organization data");

// Info
toast.info("Organization data loaded for editing");

// Warning
toast.warning("Please fill all required fields");
```

## API Integration

### Redux Actions Used

1. **fetchOrganization(id)** - Fetches organization details by ID
2. **createOrganization(data)** - Creates a new organization
3. **updateOrganization(id, data)** - Updates an existing organization

### API Endpoints

- `GET /api/v1/organizations/:id` - Fetch organization details
- `POST /api/v1/organizations` - Create organization
- `PATCH /api/v1/organizations/:id` - Update organization

## User Flow

### Create Mode
1. Navigate to `/admin/organizations/new`
2. Fill out wizard steps
3. Submit to create new organization
4. Redirect to organization details page

### Edit Mode
1. Click "Edit" button on organization details page
2. Navigate to `/admin/organizations/new?edit={id}`
3. Loading screen appears while fetching data
4. Form populates with existing organization data
5. User can modify any fields across all steps
6. Submit to update organization
7. Redirect back to organization details page

## Data Mapping

### API Response → Form Data

| API Field | Form Field | Step |
|-----------|------------|------|
| `organization_name` | `step1.name` | 1 |
| `subdomain` | `step1.slug` | 1 |
| `description` / `tagline` | `step1.description` | 1 |
| `contact_number` | `step2.adminPhone` | 2 |
| `custom_domain` | Used for admin email | 2 |
| `logo_url` | `step3.logo` | 3 |
| `favicon_url` | `step3.favicon` | 3 |
| `primary_color` | `step3.primaryColor` | 3 |
| `secondary_color` | `step3.secondaryColor` | 3 |
| `tagline` | `step3.metaTitle` | 3 |

## Features

✅ **Automatic Data Loading** - Fetches and populates form when edit ID is present  
✅ **Loading States** - Shows spinner while fetching organization data  
✅ **Toast Notifications** - User-friendly feedback for all actions  
✅ **Dynamic UI** - Header and button text adapt to mode  
✅ **Error Handling** - Graceful error messages for failed operations  
✅ **State Preservation** - Form data persists across all wizard steps  
✅ **Draft Prevention** - Disables auto-save in edit mode  
✅ **Validation** - Same validation rules apply in both modes  

## Files Modified

1. **components/organizations/wizard/WizardContainer.tsx**
   - Added edit mode detection
   - Added organization data fetching
   - Added form population logic
   - Updated submit handler
   - Added loading state

2. **components/organizations/wizard/WizardNavigation.tsx**
   - Added `isEditMode` prop
   - Updated submit button text

3. **app/layout.tsx**
   - Added ToastContainer
   - Imported react-toastify CSS

4. **package.json**
   - Added `react-toastify` dependency

## Testing

### Test Create Mode
1. Navigate to `/admin/organizations/new`
2. Verify empty form
3. Fill out all steps
4. Submit and verify creation

### Test Edit Mode
1. Navigate to organization details page
2. Click "Edit" button
3. Verify redirect to `/admin/organizations/new?edit={id}`
4. Verify loading screen appears
5. Verify form populates with existing data
6. Modify some fields
7. Submit and verify update
8. Verify redirect back to details page

### Test Error Handling
1. Test with invalid organization ID
2. Test with network errors
3. Verify error toasts appear

## Future Enhancements

1. **Admin User Data** - Fetch actual admin user information from API
2. **Image Upload** - Implement actual file upload for logos and favicons
3. **Validation** - Add field-level validation for edit mode
4. **Dirty State Detection** - Warn user about unsaved changes
5. **Audit Trail** - Track who made changes and when
6. **Rollback** - Ability to revert to previous version

## Related Documentation

- [Organization Data Mapping](./ORGANIZATION_DATA_MAPPING.md)
- [Organizations API Integration](./ORGANIZATIONS_API_INTEGRATION.md)
- [Redux Store Documentation](./store/README.md)
