# Organization Update Payload Fix

## Problem
The organization update functionality was not reflecting updated data because the payload was using hardcoded values instead of actual form data.

## Issues Fixed

### 1. Hardcoded Values in Payload
**Before:**
```typescript
const organizationData = {
  address: "Address not provided",  // ❌ Hardcoded
  country: "USA",                   // ❌ Hardcoded
  timezone: "America/New_York",     // ❌ Hardcoded
  logoUrl: formData.step3.logo || "https://example.com/logo.png",  // ❌ Fallback URL
  faviconUrl: formData.step3.favicon || "https://example.com/favicon.ico",  // ❌ Fallback URL
};
```

**After:**
```typescript
const organizationData = {
  address: currentOrganization?.address || undefined,  // ✅ Preserve existing
  country: currentOrganization?.country || "USA",      // ✅ Preserve existing
  timezone: currentOrganization?.timezone || "America/New_York",  // ✅ Preserve existing
  logoUrl: /* actual S3 URL logic */,  // ✅ Real S3 URL
  faviconUrl: /* actual S3 URL logic */,  // ✅ Real S3 URL
};
```

### 2. Logo/Favicon URL Handling
**Problem:** The form data stores either:
- `ImageData` object (with preview, file, and optional url)
- String URL (when loaded from existing organization)

**Solution:**
```typescript
logoUrl: typeof formData.step3.logo === 'string' 
  ? formData.step3.logo  // Direct S3 URL string
  : formData.step3.logo?.url || currentOrganization?.logo_url || undefined,  // From ImageData or existing

faviconUrl: typeof formData.step3.favicon === 'string'
  ? formData.step3.favicon  // Direct S3 URL string
  : formData.step3.favicon?.url || currentOrganization?.favicon_url || undefined,  // From ImageData or existing
```

### 3. S3 Upload Callback Integration
**Before:**
```typescript
onUploadComplete={(url) => {
  console.log("Logo uploaded to S3:", url);
  // Store URL separately if needed  // ❌ Not storing
}}
```

**After:**
```typescript
onUploadComplete={(url) => {
  console.log("Logo uploaded to S3:", url);
  onChange({ logo: url });  // ✅ Store S3 URL in form data
}}
```

### 4. Type Definition Update
**Before:**
```typescript
step3: {
  logo: ImageData | null;  // ❌ Only supports ImageData
  favicon: ImageData | null;  // ❌ Only supports ImageData
}
```

**After:**
```typescript
step3: {
  logo: ImageData | string | null;  // ✅ Supports both ImageData and URL string
  favicon: ImageData | string | null;  // ✅ Supports both ImageData and URL string
}
```

### 5. Undefined Value Cleanup
**Added:**
```typescript
// Remove undefined values to avoid overwriting with null
Object.keys(organizationData).forEach(key => {
  if (organizationData[key] === undefined) {
    delete organizationData[key];
  }
});
```

This ensures that fields not being updated retain their existing values in the database.

## Files Modified

### 1. WizardContainer.tsx
- ✅ Fixed `handleSubmit` to use actual form data
- ✅ Added proper S3 URL extraction logic
- ✅ Added undefined value cleanup
- ✅ Preserved existing organization data when updating

### 2. Step3BrandingTheme.tsx
- ✅ Updated `onUploadComplete` callbacks to store S3 URLs
- ✅ Modified `onChange` handlers to support both ImageData and string URLs

### 3. organization.ts (types)
- ✅ Updated `WizardFormData.step3` to support `ImageData | string | null`

### 4. storageService.ts
- ✅ Added `transformRequest` to send files as binary data
- ✅ Matches curl `--data-binary` format

## Data Flow

### Create Organization
1. User uploads logo/favicon
2. `ImageUpload` component uploads to S3
3. `onUploadComplete` stores S3 URL as string in form data
4. `handleSubmit` extracts URL from form data
5. API receives S3 URL in payload

### Update Organization
1. Existing organization data loaded into form
2. Logo/favicon stored as string URL
3. User can keep existing or upload new
4. If new upload: S3 URL replaces old URL
5. If no change: existing URL preserved
6. `handleSubmit` sends updated data to API

## Testing Checklist

### Create Mode
- [ ] Upload logo → verify S3 URL stored
- [ ] Upload favicon → verify S3 URL stored
- [ ] Submit form → verify API receives S3 URLs
- [ ] Check organization details → verify images display

### Edit Mode
- [ ] Load existing organization → verify images display
- [ ] Keep existing logo → verify URL preserved
- [ ] Upload new logo → verify new S3 URL stored
- [ ] Update colors only → verify logo URL unchanged
- [ ] Submit form → verify API receives correct data
- [ ] Check organization details → verify all updates applied

### Edge Cases
- [ ] Upload fails → verify form still submittable
- [ ] No logo uploaded → verify undefined sent (not null)
- [ ] Update without changing images → verify URLs preserved
- [ ] Update description only → verify other fields unchanged

## API Payload Example

### Create Organization
```json
{
  "organizationName": "Test Org",
  "subdomain": "testorg",
  "customDomain": "testorg.onpointsoft.com",
  "logoUrl": "https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345-logo.png",
  "faviconUrl": "https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345-favicon.ico",
  "primaryColor": "#3B82F6",
  "secondaryColor": "#10B981",
  "adminName": "John Doe",
  "adminEmail": "john@testorg.com"
}
```

### Update Organization
```json
{
  "organizationName": "Updated Org Name",
  "primaryColor": "#FF5722",
  "secondaryColor": "#4CAF50",
  "logoUrl": "https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345-logo-new.png"
  // Other fields omitted if unchanged
}
```

## Benefits

1. **Accurate Updates**: All form data properly reflected in API payload
2. **S3 Integration**: Real S3 URLs used instead of placeholders
3. **Data Preservation**: Existing values not overwritten with defaults
4. **Type Safety**: TypeScript types support both ImageData and URLs
5. **Flexible**: Works for both create and update operations

## Notes

- The `ImageUpload` component handles both preview (base64) and final URL (S3)
- Form data can contain either `ImageData` objects or string URLs
- The `handleSubmit` function intelligently extracts the correct URL
- Undefined values are removed to prevent null overwrites
- Existing organization data is preserved when not explicitly updated
