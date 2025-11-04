# Organization Data Mapping

This document explains how the API response data is transformed to match the UI component structure.

## API Response Structure

The API returns organization data in a flat structure:

```json
{
  "id": "9",
  "organization_name": "Acme Corporation",
  "organization_id": "ORG-EF328407",
  "subdomain": "acme1",
  "custom_domain": "acme.com",
  "contact_number": "1234567890",
  "address": "123 Main St, City, State 12345",
  "country": "USA",
  "timezone": "America/New_York",
  "logo_url": "https://example.com/logo.png",
  "primary_color": "#007bff",
  "secondary_color": "#6c757d",
  "favicon_url": "https://example.com/favicon.ico",
  "status": "active",
  "subscription_plan_id": "2",
  "trial_ends_at": "2025-11-17T19:14:23.753Z",
  "subscription_starts_at": null,
  "subscription_ends_at": null,
  "created_by": null,
  "created_at": "2025-11-03T19:14:23.750Z",
  "updated_at": "2025-11-03T19:14:23.750Z",
  "tagline": "Your trusted partner in compliance",
  "description": "Full description of the organization",
  "plan_name": "Starter",
  "plan_code": "STARTER",
  "agents_count": 0,
  "idnc_numbers_count": 0
}
```

## UI Expected Structure

The UI components expect a nested structure with the following objects:

```typescript
{
  // Original API fields
  ...apiResponse,
  
  // Mapped fields
  name: string,              // from organization_name
  slug: string,              // from subdomain
  createdAt: string,         // from created_at
  
  // Nested objects
  admin: {
    name: string,
    email: string,
    phone: string,
    status: "active" | "pending",
    lastLogin: string | null
  },
  
  tenant: {
    subdomain: string,       // subdomain + domain
    customDomain: string,    // from custom_domain
    sslStatus: "active" | "pending" | "failed"
  },
  
  stats: {
    totalAgents: number,     // from agents_count
    activeAgents: number,    // from agents_count
    pendingInvites: number,
    storageUsed: number,
    storageQuota: number
  },
  
  branding: {
    logo: string,            // from logo_url
    favicon: string,         // from favicon_url
    primaryColor: string,    // from primary_color
    secondaryColor: string,  // from secondary_color
    metaTitle: string,       // from tagline
    metaDescription: string, // from description
    metaKeywords: string[]
  }
}
```

## Data Transformation

The transformation happens in `/app/admin/organizations/[id]/page.tsx`:

```typescript
const transformedOrganization = currentOrganization ? {
  ...currentOrganization,
  name: currentOrganization.organization_name,
  slug: currentOrganization.subdomain,
  createdAt: currentOrganization.created_at,
  description: currentOrganization.description || currentOrganization.tagline,
  admin: {
    name: "Admin User",
    email: "admin@" + currentOrganization.custom_domain,
    phone: currentOrganization.contact_number,
    status: "active",
    lastLogin: null,
  },
  tenant: {
    subdomain: currentOrganization.subdomain + ".yourdomain.com",
    customDomain: currentOrganization.custom_domain,
    sslStatus: "active",
  },
  stats: {
    totalAgents: currentOrganization.agents_count || 0,
    activeAgents: currentOrganization.agents_count || 0,
    pendingInvites: 0,
    storageUsed: 0,
    storageQuota: 10,
  },
  branding: {
    logo: currentOrganization.logo_url,
    favicon: currentOrganization.favicon_url,
    primaryColor: currentOrganization.primary_color,
    secondaryColor: currentOrganization.secondary_color,
    metaTitle: currentOrganization.tagline || currentOrganization.organization_name,
    metaDescription: currentOrganization.description || "",
    metaKeywords: [],
  },
} : null;
```

## Component Usage

All tab components receive the transformed organization data:

```tsx
{activeTab === "overview" && <TabOverview organization={transformedOrganization} />}
{activeTab === "agents" && <TabAgents organization={transformedOrganization} />}
{activeTab === "branding" && <TabBrandingSEO organization={transformedOrganization} />}
{activeTab === "settings" && <TabSettings organization={transformedOrganization} />}
{activeTab === "activity" && <TabActivity organization={transformedOrganization} />}
```

## Benefits

1. **No UI Changes Required**: Existing UI components work without modification
2. **Single Source of Truth**: API data is transformed in one place
3. **Type Safety**: TypeScript ensures correct data structure
4. **Backward Compatible**: Original API fields are preserved via spread operator
5. **Easy to Update**: If API structure changes, update transformation logic only

## Future Improvements

1. **Admin Data**: Fetch actual admin user data from API
2. **Real Stats**: Get actual agent counts and storage data
3. **Type Definitions**: Create proper TypeScript interfaces for transformed data
4. **Utility Function**: Extract transformation logic to a separate utility function
5. **Caching**: Cache transformed data to avoid recalculation

## Related Files

- `/app/admin/organizations/[id]/page.tsx` - Main transformation logic
- `/components/organizations/details/TabOverview.tsx` - Overview tab component
- `/components/organizations/details/TabAgents.tsx` - Agents tab component
- `/components/organizations/details/TabBrandingSEO.tsx` - Branding tab component
- `/components/organizations/details/TabSettings.tsx` - Settings tab component
- `/components/organizations/details/TabActivity.tsx` - Activity tab component
- `/store/actions/organizationActions.ts` - Redux actions and API types
- `/store/reducers/organizationReducer.ts` - Redux state management
