# S3 Upload Implementation

## Overview
The image upload system uses AWS S3 presigned URLs to securely upload files directly from the browser to S3, bypassing the backend server for the actual file transfer.

## Upload Flow

### Step 1: Get Presigned URL from Backend
```typescript
POST https://api-idnc.onpointsoft.com/api/v1/storage/presigned-url
Headers:
  Authorization: Bearer {accessToken}
  Content-Type: application/json
Body:
  {
    "key": "organizations/logos/ORG-12345678-logo.png",
    "expiresIn": 3600
  }

Response:
  {
    "presignedUrl": "https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345678-logo.png?X-Amz-Algorithm=...",
    "fileUrl": "https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345678-logo.png"
  }
```

### Step 2: Upload File to S3 Using Presigned URL
```typescript
PUT {presignedUrl}
Headers:
  Content-Type: image/png (or appropriate file type)
Body:
  Binary file data
```

This matches the curl command format:
```bash
curl --location --request PUT 'https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/ORG-12345678-logo.png?X-Amz-Algor...' \
--header 'Content-Type: image/png' \
--data-binary '@/path/to/file.png'
```

### Step 3: Return Final File URL
The backend returns the permanent S3 URL that can be used to access the uploaded file.

## Implementation Details

### storageService.ts
Two main functions handle S3 uploads:

#### 1. uploadOrganizationImage()
Specialized function for organization logos and favicons:
```typescript
uploadOrganizationImage(file, organizationId, type, accessToken)
// Automatically generates key: organizations/{type}s/{organizationId}-{type}.{ext}
```

#### 2. uploadFile()
Generic function for any file type:
```typescript
uploadFile(file, key, accessToken)
// Uses custom key provided by caller
```

### Key Configuration
```typescript
transformRequest: [(data) => data]
```
This prevents axios from transforming the File object, ensuring it's sent as binary data (matching curl's `--data-binary` flag).

### ImageUpload Component
The `ImageUpload.tsx` component handles the UI and upload process:

1. **File Selection**: Drag & drop or click to browse
2. **Preview Generation**: Creates base64 preview for immediate display
3. **S3 Upload**: If `uploadToS3={true}`, uploads to S3 via storageService
4. **Progress Tracking**: Shows upload status to user
5. **URL Callback**: Calls `onUploadComplete(url)` with final S3 URL

## Usage Example

### In Organization Wizard (Step 3)
```tsx
<ImageUpload
  label="Organization Logo"
  accept=".png,.jpg,.jpeg"
  maxSize={2 * 1024 * 1024} // 2MB
  value={logoData}
  onChange={setLogoData}
  uploadToS3={true}
  organizationId={organizationId}
  imageType="logos"
  accessToken={accessToken}
  onUploadComplete={(url) => {
    // Update form with S3 URL
    setFormData({ ...formData, logoUrl: url });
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

## Error Handling

### Upload Failures
- Network errors are caught and logged
- User sees "Upload failed. Using local preview."
- Form can still be submitted with base64 preview
- Backend can handle re-upload if needed

### Presigned URL Expiration
- URLs expire after 3600 seconds (1 hour)
- If upload takes too long, user needs to retry
- Consider reducing expiration for better security

## Security Considerations

1. **Presigned URLs**: Backend validates user permissions before generating URL
2. **Content-Type**: Enforced to prevent malicious file uploads
3. **File Size**: Validated on frontend and backend
4. **Expiration**: URLs auto-expire after 1 hour
5. **CORS**: S3 bucket configured to allow browser uploads

## Testing

### Test Upload Flow
1. Select an image file
2. Verify preview appears immediately
3. Check console for "Uploading to cloud storage..." message
4. Confirm "Upload complete!" message
5. Verify S3 URL is returned
6. Check S3 bucket for uploaded file

### Test Error Scenarios
1. Network disconnection during upload
2. Invalid file type
3. File too large
4. Expired presigned URL
5. Invalid access token

## Troubleshooting

### Upload Fails with CORS Error
- Check S3 bucket CORS configuration
- Ensure presigned URL includes correct CORS headers

### Upload Succeeds but File Not Accessible
- Verify S3 bucket permissions
- Check file ACL settings
- Ensure fileUrl is correct

### Upload Slow or Times Out
- Check file size (compress large images)
- Verify network connection
- Consider chunked uploads for large files

## Future Enhancements

1. **Progress Bar**: Show actual upload percentage
2. **Chunked Uploads**: Support for large files (>5MB)
3. **Image Compression**: Auto-compress before upload
4. **Multiple Files**: Batch upload support
5. **Retry Logic**: Auto-retry failed uploads
6. **CDN Integration**: Use CloudFront for faster delivery
