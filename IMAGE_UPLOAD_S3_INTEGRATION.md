# Image Upload with S3 Presigned URL Integration

## Overview
The ImageUpload component now supports direct upload to AWS S3 using presigned URLs. This provides secure, scalable image storage for organization logos, favicons, and other assets.

## API Endpoint
```
POST /api/v1/storage/presigned-url
```

### Request
```json
{
  "key": "organizations/logos/ORG-12345678-logo.png",
  "expiresIn": 3600
}
```

### Response
```json
{
  "presignedUrl": "https://s3.amazonaws.com/bucket/path?signature=...",
  "fileUrl": "https://s3.amazonaws.com/bucket/path"
}
```

## Implementation

### 1. Storage Service (`services/storageService.ts`)

Created a new service with two main functions:

#### `uploadOrganizationImage()`
Specialized function for uploading organization logos and favicons:
```typescript
uploadOrganizationImage(
  file: File,
  organizationId: string,
  type: 'logo' | 'favicon',
  accessToken: string
): Promise<string>
```

**Process:**
1. Generates S3 key: `organizations/{type}s/{organizationId}-{type}.{extension}`
2. Requests presigned URL from backend
3. Uploads file directly to S3 using presigned URL
4. Returns the final file URL

#### `uploadFile()`
Generic function for any file upload:
```typescript
uploadFile(
  file: File,
  key: string,
  accessToken: string
): Promise<string>
```

### 2. ImageUpload Component (`components/organizations/shared/ImageUpload.tsx`)

Enhanced with S3 upload capabilities:

#### New Props
```typescript
interface ImageUploadProps {
  // ... existing props
  uploadToS3?: boolean;           // Enable S3 upload
  organizationId?: string;         // Organization ID for key generation
  imageType?: 'logo' | 'favicon'; // Image type
  accessToken?: string;            // JWT token for auth
  onUploadComplete?: (url: string) => void; // Callback with S3 URL
}
```

#### Upload Flow
1. **File Selection** - User selects/drops file
2. **Validation** - Validates type, size, dimensions
3. **Preview** - Generates base64 preview immediately
4. **S3 Upload** (if enabled):
   - Shows "Uploading to cloud storage..." with spinner
   - Calls `uploadFile()` with generated key
   - Updates image data with S3 URL
   - Shows "Upload complete!" message
   - Calls `onUploadComplete()` callback

#### UI States
- **Uploading**: Shows spinner with progress message
- **Success**: Shows checkmark with "Upload complete!"
- **Error**: Shows "Upload failed. Using local preview."
- **Dimension Warning**: Shows if image size doesn't match recommended

### 3. ImageData Type (`lib/types/organization.ts`)

Updated to include S3 URL:
```typescript
export interface ImageData {
  file?: File;
  preview: string;  // Base64 or URL
  name: string;
  size: number;
  type: string;
  url?: string;     // S3 URL after upload
}
```

### 4. Next.js Config (`next.config.js`)

Added S3 domains for Next.js Image optimization:
```javascript
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 's3-alpha.figma.com' },
    { protocol: 'https', hostname: '**.amazonaws.com' },
    { protocol: 'https', hostname: 's3.amazonaws.com' },
    { protocol: 'https', hostname: '**.s3.amazonaws.com' },
  ],
}
```

## Usage Example

### Basic Usage (Local Preview Only)
```tsx
<ImageUpload
  label="Organization Logo"
  accept=".png,.jpg,.jpeg"
  maxSize={5 * 1024 * 1024}
  recommended={{ width: 512, height: 512 }}
  value={logoData}
  onChange={setLogoData}
  error={errors.logo}
  required
/>
```

### With S3 Upload
```tsx
const [logoData, setLogoData] = useState<ImageData | null>(null);
const [logoUrl, setLogoUrl] = useState<string>("");
const accessToken = localStorage.getItem('access_token');

<ImageUpload
  label="Organization Logo"
  accept=".png,.jpg,.jpeg"
  maxSize={5 * 1024 * 1024}
  recommended={{ width: 512, height: 512 }}
  value={logoData}
  onChange={setLogoData}
  error={errors.logo}
  required
  // S3 Upload props
  uploadToS3={true}
  organizationId="ORG-12345678"
  imageType="logo"
  accessToken={accessToken}
  onUploadComplete={(url) => {
    setLogoUrl(url);
    console.log("Logo uploaded to:", url);
  }}
/>
```

## File Naming Convention

### Logos
```
organizations/logos/{organizationId}-logo.{extension}
Example: organizations/logos/ORG-12345678-logo.png
```

### Favicons
```
organizations/favicons/{organizationId}-favicon.{extension}
Example: organizations/favicons/ORG-12345678-favicon.ico
```

## Security

### Authentication
- All presigned URL requests require Bearer token
- Token passed in Authorization header
- Backend validates token before generating presigned URL

### Presigned URL
- Expires after 3600 seconds (1 hour)
- Only allows PUT operation
- Scoped to specific S3 key
- No AWS credentials exposed to client

### File Validation
- Client-side: Type, size, dimensions
- Server-side: Should validate on presigned URL generation
- Content-Type header enforced during S3 upload

## Error Handling

### Upload Errors
```typescript
try {
  const url = await uploadFile(file, key, token);
  // Success
} catch (error) {
  // Falls back to local preview
  // Shows "Upload failed" message
  // User can still proceed with base64
}
```

### Common Errors
- **401 Unauthorized**: Invalid or expired access token
- **403 Forbidden**: Insufficient permissions
- **Network Error**: Connection issues
- **S3 Error**: Presigned URL expired or invalid

## Benefits

### Performance
- ✅ Direct upload to S3 (no backend proxy)
- ✅ Immediate base64 preview while uploading
- ✅ Parallel upload doesn't block UI

### Scalability
- ✅ Offloads storage from backend server
- ✅ S3 handles large files efficiently
- ✅ CDN-ready URLs for fast delivery

### Security
- ✅ No AWS credentials in frontend
- ✅ Time-limited presigned URLs
- ✅ Token-based authentication

### User Experience
- ✅ Instant preview before upload
- ✅ Upload progress indicator
- ✅ Graceful error handling
- ✅ Works offline (local preview)

## Integration with Organization Wizard

The wizard can use uploaded URLs when creating organizations:

```typescript
const handleSubmit = async () => {
  const organizationData = {
    name: formData.step1.name,
    slug: formData.step1.slug,
    // Use S3 URLs if available, otherwise base64
    logoUrl: formData.step3.logo?.url || formData.step3.logo?.preview,
    faviconUrl: formData.step3.favicon?.url || formData.step3.favicon?.preview,
    primaryColor: formData.step3.primaryColor,
    // ... other fields
  };
  
  await createOrganization(organizationData);
};
```

## Testing

### Local Development
1. Set `uploadToS3={false}` for local testing
2. Uses base64 preview only
3. No API calls made

### With API
1. Ensure backend is running
2. Valid access token required
3. S3 bucket must be configured
4. Test with different file types and sizes

### Test Cases
- ✅ Upload PNG logo
- ✅ Upload ICO favicon
- ✅ File too large (should reject)
- ✅ Invalid file type (should reject)
- ✅ Wrong dimensions (should warn)
- ✅ Network error (should fallback)
- ✅ Expired token (should show error)

## Future Enhancements

1. **Progress Bar**: Show upload percentage
2. **Image Cropping**: Allow users to crop before upload
3. **Multiple Files**: Support batch uploads
4. **Drag Reorder**: For multiple images
5. **Image Optimization**: Compress before upload
6. **Retry Logic**: Auto-retry failed uploads
7. **Cancel Upload**: Allow user to cancel in-progress uploads
