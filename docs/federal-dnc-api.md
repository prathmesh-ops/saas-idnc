# Federal DNC API Documentation

## Table of Contents
1. [Authentication](#authentication)
2. [Federal DNC Management APIs](#federal-dnc-management-apis)
3. [File Processing & Status](#file-processing--status)
4. [Statistics & Reports](#statistics--reports)

---

## Authentication

All API endpoints require JWT Bearer token authentication.

**Headers Required:**
```
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

**Base URL:** `http://localhost:3000/api/v1`

---

## Federal DNC Management APIs

### 1. Upload Federal DNC File

Upload a new Federal DNC registry file (text file with phone numbers).

**Endpoint:** `POST /api/v1/national-dnc/upload` 

**Authorization:** Organization Admin only

**Content-Type:** `multipart/form-data` 

**Request Body (Form Data):**
- `file` (required): Text file containing phone numbers (one per line)

**cURL Example:**
```bash
curl -X POST "http://localhost:3000/api/v1/national-dnc/upload" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/federal_dnc_registry.txt"
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "File uploaded successfully. Processing started.",
  "data": {
    "fileId": "FDNC-20251225-001",
    "fileName": "federal_dnc_registry.txt",
    "status": "processing",
    "uploadedAt": "2025-12-25T06:00:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid file format"
}
```

---

### 2. Get Current Federal DNC Status

Get the current active Federal DNC registry status and details.

**Endpoint:** `GET /api/v1/national-dnc/current` 

**Authorization:** All authenticated users

**cURL Example:**
```bash
curl -X GET "http://localhost:3000/api/v1/national-dnc/current" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "currentCollection": "federal_dnc_1735107600000",
    "totalRecords": 2500000,
    "lastUpdated": "2025-12-25T06:00:00.000Z",
    "fileDetails": {
      "fileId": "FDNC-20251225-001",
      "fileName": "federal_dnc_registry.txt",
      "uploadedBy": "Admin User",
      "uploadedAt": "2025-12-25T05:30:00.000Z",
      "processingDuration": "3m 45s"
    }
  }
}
```

**Response when no data:**
```json
{
  "success": true,
  "data": {
    "currentCollection": null,
    "totalRecords": 0,
    "lastUpdated": null,
    "message": "No files have been uploaded yet"
  }
}
```

---

### 3. List All Federal DNC Files

Get a list of all uploaded Federal DNC files with pagination.

**Endpoint:** `GET /api/v1/national-dnc/files` 

**Authorization:** Organization Admin only

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (pending, processing, active, archived, cold_storage, failed)
- `sortBy` (optional): Field to sort by (default: uploaded_at)
- `sortOrder` (optional): Sort order - asc or desc (default: desc)

**cURL Example:**
```bash
curl -X GET "http://localhost:3000/api/v1/national-dnc/files?page=1&limit=10&status=active" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "files": [
      {
        "fileId": "FDNC-20251225-001",
        "fileName": "federal_dnc_registry.txt",
        "totalRecords": 2500000,
        "status": "active",
        "isCurrent": true,
        "uploadedBy": "Admin User",
        "uploadedAt": "2025-12-25T05:30:00.000Z",
        "processingDuration": "3m 45s"
      },
      {
        "fileId": "FDNC-20251220-002",
        "fileName": "old_federal_registry.txt",
        "totalRecords": 2400000,
        "status": "archived",
        "isCurrent;Current": false();,
        .push(uploadedAt": "NOT-202 .push(202.
        ".push(" .push(MUST "processingDuration": .
      }
   .
    ],
 .push(" .push( .
    ],
PERFECT .push(S .push.
      "totalFilesUploaded": 8,
      "activeFiles": 1,
      "archivedFiles": 5,
      "coldStorageFiles": 1,
      "failedFiles": 1,
      "processingFiles": 0,
      "totalRecordsInCurrent": 2500000
    },
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

---

### 4. Get Federal DNC File Details

Get detailed information about a specific Federal DNC file.

**Endpoint:** `GET /api/v1/national-dnc/files/{fileId}` 

**Authorization:** Organization Admin only

**Path Parameters:**
- `fileId` (required): File ID (e.g., FDNC-20251225-001)

**cURL Example:**
```bash
curl -X GET "http://localhost:3000/api/v1/national-dnc/files/FDNC-20251225-001" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
``.
```


**Success歌声 Response (
```json .push({
 .push.
  "success": true,
  "data": {
    "fileId": "FDNC-20251225-001",
    "collectionName": "federal_dnc_1735107600000",
    "fileName": "federal_dnc_registry.txt",
    "filePath": "/uploads/federal_dnc_registry.txt",
    "fileSizeBytes": 85000000,
    "fileSizeMb": 81.04,
    "totalRecords": 2500000,
    "status": "active",
    "isCurrent": true,
    "uploadedBy": {
      "id": 1,
      "name": "Admin User"
    },
    "uploadedAt": "2025-12-25T05:30:00.000Z",
    "processing": {
      "startedAt": "2025-12-25T05:30:05.000Z",
      "completedAt": "2025-12-25T05:33:50.000Z",
      "durationMs": 225000,
      "durationFormatted": "3m 45s",
      "recordsProcessed": 2500000,
      "recordsFailed": 0,
      "errorMessage": null
    },
    "coldStorage": {
      "path": null,
      "archived_at": null
    }
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "File not found: FDNC-20251225-001"
}
```

---

### 5. Get Federal DNC Statistics

Get comprehensive statistics about Federal DNC registry.

**Endpoint:** `GET /api/v1/national-dnc/statistics` 

**Authorization:** Organization Admin only

**cURL Example:**
```bash
curl -X GET "http://localhost:3000/api/v1/national-dnc/statistics" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalFilesUploaded": 8,
      "activeFiles": 1,
      "archivedFiles": 5,
      "coldStorageFiles": 1,
      "failedFiles": 1,
      "processingFiles": 0
    },
    "currentCollection": {
      "name": "federal_dnc_1735107600000",
      "totalRecords": 2500000,
      "uploadedAt": "2025-12-25T05:30:00.000Z"
    },
    "storageEstimate": {
      "mongodbMb": 45,
      "recordsInMemory": 2500000
    },
    "recentUploads": [
      {
        "fileId": "FDNC-20251225-001",
        "fileName": "federal_dnc_registry.txt",
        "uploadedAt": "2025-12-25T05:30:00.000Z",
        "records": 2500000,
        "status": "active"
      }
    ]
  }
}
```

---

## File Processing & Status

### File Status Types

- **pending**: File uploaded, waiting to be processed
- **processing**: File is currently being processed
- **active**: File processed successfully and is the current active registry
- **archived**: Previous file that has been superseded by a newer one
- **cold_storage**: Old files moved to cold storage for cost optimization
- **failed**: File processing failed due to errors

### Processing Workflow

1. **Upload**: File is uploaded via multipart/form-data
2. **Validation**: File format and content validation
3. **Processing**: Phone numbers are extracted and indexed
4. **Activation**: Successfully processed file becomes the active registry
5. **Archival**: Previous active files are automatically archived

---

## Statistics & Reports

### Key Metrics

- **Total Records**: Number of phone numbers in current active registry
- **Processing Time**: Time taken to process uploaded files
- **Storage Usage**: MongoDB storage consumption
- **Upload History**: Timeline of all file uploads

### Data Retention

- **Active Files**: 1 file (most recent)
- **Archived Files**: 5 most recent previous files
- **Cold Storage**: Files older than the 5 most recent
- **Failed Files**: Retained for 30 days for troubleshooting

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created successfully |
| 400 | Bad request (invalid data) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Resource not found |
| 500 | Internal server error |

---

## Important Notes

1. **File Format**: Only plain text files with one phone number per line are supported
2. **Phone Number Format**: Numbers should be 10 digits (US format) without formatting
3. **File Size Limit**: Maximum file size is 100MB
4. **Processing Time**: Large files may take several minutes to process
5. **Concurrent Uploads**: Only one file can be processed at a time
6. **Automatic Updates**: Previous active files are automatically archived when new files are activated

---

## Integration Example Flow

### Scenario: Upload New Federal DNC Registry

1. **Frontend**: User selects and uploads Federal DNC file
2. **Call API**: POST `/api/v1/national-dnc/upload` with file
3. **Response**: System returns file ID and processing status
4. **Monitoring**: Frontend polls GET `/api/v1/national-dnc/files/{fileId}` for status
5. **Completion**: When status becomes "active", update UI to show new registry

### Scenario: Check Current Registry Status

1. **Frontend**: Dashboard loads
2. **Call API**: GET `/api/v1/national-dnc/current`
3. **Response**: Display current registry information and statistics
4. **UI Update**: Show total records, last updated time, and file details

---

**Document Version:** 1.0  
**Last Updated:** December 25, 2025  
**Base URL:** `http://localhost:3000/api/v1`
