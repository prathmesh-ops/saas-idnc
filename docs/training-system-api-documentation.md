# Training System API Documentation

## Overview

This document provides comprehensive documentation for the Training Management System, including database schema, API endpoints, and data models for both Admin and Agent interfaces.

---

## Database Schema

### 1. Training Sections Table (`training_sections`)

Stores training course sections/categories.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique section identifier |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants table |
| title | VARCHAR(255) | NOT NULL | Section title |
| description | TEXT | | Section description |
| category | VARCHAR(100) | | Section category (e.g., Onboarding, Compliance, Product) |
| thumbnail_url | VARCHAR(500) | | URL to section thumbnail image |
| thumbnail_type | VARCHAR(20) | | Thumbnail type: 'image' or 'video' |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'Active' | Status: 'Active' or 'Archived' |
| order | INTEGER | NOT NULL, DEFAULT 0 | Display order for sorting |
| created_by | UUID | FOREIGN KEY | Reference to users table (who created) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_tenant_id` on `tenant_id`
- `idx_status` on `status`
- `idx_order` on `order`

---

### 2. Training Materials Table (`training_materials`)

Stores individual training materials (videos, documents, presentations, quizzes).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique material identifier |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants table |
| section_id | UUID | FOREIGN KEY | Reference to training_sections (NULL for standalone materials) |
| title | VARCHAR(255) | NOT NULL | Material title |
| type | VARCHAR(20) | NOT NULL | Material type: 'video', 'document', 'presentation', 'quiz' |
| file_url | VARCHAR(500) | NOT NULL | URL to the material file |
| file_size | BIGINT | | File size in bytes |
| duration | VARCHAR(20) | | Duration in format "MM:SS" (for videos) |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'Active' | Status: 'Active' or 'Archived' |
| mandatory | BOOLEAN | NOT NULL, DEFAULT false | Whether material is mandatory |
| uploaded_by | UUID | FOREIGN KEY | Reference to users table (who uploaded) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_tenant_id` on `tenant_id`
- `idx_section_id` on `section_id`
- `idx_status` on `status`
- `idx_type` on `type`
- `idx_mandatory` on `mandatory`

---

### 3. Training Progress Table (`training_progress`)

Tracks agent progress on training materials.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique progress record identifier |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants table |
| user_id | UUID | FOREIGN KEY, NOT NULL | Reference to users table (agent) |
| material_id | UUID | FOREIGN KEY, NOT NULL | Reference to training_materials |
| section_id | UUID | FOREIGN KEY | Reference to training_sections (NULL for standalone) |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'not_started' | Status: 'not_started', 'in_progress', 'completed' |
| progress_percentage | INTEGER | NOT NULL, DEFAULT 0 | Progress percentage (0-100) |
| time_spent | INTEGER | NOT NULL, DEFAULT 0 | Time spent in minutes |
| completed_at | TIMESTAMP | | Completion timestamp |
| last_accessed_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last access timestamp |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_tenant_id` on `tenant_id`
- `idx_user_id` on `user_id`
- `idx_material_id` on `material_id`
- `idx_section_id` on `section_id`
- `idx_status` on `status`
- `idx_user_material` UNIQUE on `(user_id, material_id)`

---

### 4. Training Attendance Table (`training_attendance`)

Tracks attendance for training sessions (optional for future use).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique attendance record identifier |
| tenant_id | UUID | FOREIGN KEY, NOT NULL | Reference to tenants table |
| user_id | UUID | FOREIGN KEY, NOT NULL | Reference to users table (agent) |
| section_id | UUID | FOREIGN KEY | Reference to training_sections |
| session_date | DATE | NOT NULL | Session date |
| check_in_time | TIMESTAMP | | Check-in timestamp |
| check_out_time | TIMESTAMP | | Check-out timestamp |
| status | VARCHAR(20) | NOT NULL | Status: 'present', 'absent', 'late' |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_tenant_id` on `tenant_id`
- `idx_user_id` on `user_id`
- `idx_section_id` on `section_id`
- `idx_session_date` on `session_date`

---

## API Endpoints

### Admin Training Management APIs

#### 1. Training Sections

##### Get All Sections
```
GET /api/training/sections
Query Parameters:
  - tenant_id: string (required)
  - status: string (optional) - 'Active' or 'Archived'
  - search: string (optional) - search in title and description
  - page: number (optional) - pagination page
  - limit: number (optional) - items per page

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "string",
      "description": "string",
      "category": "string",
      "thumbnail_url": "string",
      "thumbnail_type": "string",
      "status": "Active",
      "order": 1,
      "training_count": 5,
      "created_by": "uuid",
      "created_at": "timestamp",
      "updated_at": "timestamp"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

##### Get Section by ID
```
GET /api/training/sections/:sectionId
Query Parameters:
  - tenant_id: string (required)

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "category": "string",
    "thumbnail_url": "string",
    "thumbnail_type": "string",
    "status": "Active",
    "order": 1,
    "materials": [...],
    "created_by": "uuid",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  }
}
```

##### Create Section
```
POST /api/training/sections
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "title": "string",
  "description": "string",
  "category": "string",
  "thumbnail_url": "string",
  "thumbnail_type": "string",
  "status": "Active",
  "order": 1
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

##### Update Section
```
PUT /api/training/sections/:sectionId
Headers:
  - Content-Type: application/json
Body:
{
  "title": "string",
  "description": "string",
  "category": "string",
  "thumbnail_url": "string",
  "thumbnail_type": "string",
  "status": "Active",
  "order": 1
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

##### Delete Section
```
DELETE /api/training/sections/:sectionId
Query Parameters:
  - tenant_id: string (required)

Response:
{
  "success": true,
  "message": "Section deleted successfully"
}
```

##### Update Section Order
```
PUT /api/training/sections/order
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "section_ids": ["uuid1", "uuid2", "uuid3"]
}

Response:
{
  "success": true,
  "message": "Section order updated successfully"
}
```

---

#### 2. Training Materials

##### Get All Materials
```
GET /api/training/materials
Query Parameters:
  - tenant_id: string (required)
  - section_id: string (optional) - filter by section
  - status: string (optional) - 'Active' or 'Archived'
  - type: string (optional) - 'video', 'document', 'presentation', 'quiz'
  - mandatory: boolean (optional)
  - search: string (optional) - search in title
  - page: number (optional)
  - limit: number (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "section_id": "uuid",
      "title": "string",
      "type": "video",
      "file_url": "string",
      "file_size": 52428800,
      "duration": "15:30",
      "status": "Active",
      "mandatory": true,
      "uploaded_by": "uuid",
      "created_at": "timestamp",
      "updated_at": "timestamp"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

##### Get Materials by Section
```
GET /api/training/sections/:sectionId/materials
Query Parameters:
  - tenant_id: string (required)

Response:
{
  "success": true,
  "data": [...]
}
```

##### Get Standalone Materials
```
GET /api/training/materials/standalone
Query Parameters:
  - tenant_id: string (required)
  - status: string (optional)

Response:
{
  "success": true,
  "data": [...]
}
```

##### Get Material by ID
```
GET /api/training/materials/:materialId
Query Parameters:
  - tenant_id: string (required)

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "section_id": "uuid",
    "title": "string",
    "type": "video",
    "file_url": "string",
    "file_size": 52428800,
    "duration": "15:30",
    "status": "Active",
    "mandatory": true,
    "uploaded_by": "uuid",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  }
}
```

##### Create Material
```
POST /api/training/materials
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "section_id": "uuid", // optional - can be null for standalone
  "title": "string",
  "type": "video",
  "file_url": "string",
  "file_size": 52428800,
  "duration": "15:30",
  "status": "Active",
  "mandatory": true
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

##### Update Material
```
PUT /api/training/materials/:materialId
Headers:
  - Content-Type: application/json
Body:
{
  "section_id": "uuid",
  "title": "string",
  "type": "video",
  "file_url": "string",
  "file_size": 52428800,
  "duration": "15:30",
  "status": "Active",
  "mandatory": true
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

##### Delete Material
```
DELETE /api/training/materials/:materialId
Query Parameters:
  - tenant_id: string (required)

Response:
{
  "success": true,
  "message": "Material deleted successfully"
}
```

##### Update Material Order
```
PUT /api/training/sections/:sectionId/materials/order
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "material_ids": ["uuid1", "uuid2", "uuid3"]
}

Response:
{
  "success": true,
  "message": "Material order updated successfully"
}
```

---

#### 3. File Upload

##### Upload File
```
POST /api/training/upload
Headers:
  - Content-Type: multipart/form-data
Body:
  - file: File (required)
  - tenant_id: string (required)
  - type: string (required) - 'thumbnail', 'video', 'document', 'presentation', 'quiz'

Response:
{
  "success": true,
  "data": {
    "file_url": "string",
    "file_size": 52428800,
    "file_name": "string"
  }
}
```

---

### Agent Training APIs

#### 1. Training Sections

##### Get Available Sections
```
GET /api/training/sections/available
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)
  - status: string (optional) - default 'Active'
  - search: string (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "string",
      "description": "string",
      "category": "string",
      "thumbnail_url": "string",
      "thumbnail_type": "string",
      "status": "Active",
      "order": 1,
      "training_count": 5,
      "progress": {
        "total": 5,
        "completed": 3,
        "percentage": 60
      }
    }
  ]
}
```

##### Get Section Details with Progress
```
GET /api/training/sections/:sectionId/details
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "category": "string",
    "thumbnail_url": "string",
    "thumbnail_type": "string",
    "status": "Active",
    "order": 1,
    "materials": [
      {
        "id": "uuid",
        "title": "string",
        "type": "video",
        "file_url": "string",
        "file_size": 52428800,
        "duration": "15:30",
        "mandatory": true,
        "progress": {
          "status": "completed",
          "progress_percentage": 100,
          "time_spent": 15,
          "completed_at": "timestamp"
        }
      }
    ],
    "progress": {
      "total": 5,
      "completed": 3,
      "percentage": 60
    }
  }
}
```

---

#### 2. Training Materials

##### Get Standalone Materials
```
GET /api/training/materials/standalone/available
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)
  - status: string (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "string",
      "type": "video",
      "file_url": "string",
      "file_size": 52428800,
      "duration": "15:30",
      "mandatory": true,
      "uploaded_by": "uuid",
      "created_at": "timestamp",
      "progress": {
        "status": "completed",
        "progress_percentage": 100,
        "time_spent": 9,
        "completed_at": "timestamp"
      }
    }
  ]
}
```

##### Get Material Details
```
GET /api/training/materials/:materialId/details
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "section_id": "uuid",
    "title": "string",
    "type": "video",
    "file_url": "string",
    "file_size": 52428800,
    "duration": "15:30",
    "mandatory": true,
    "uploaded_by": "uuid",
    "created_at": "timestamp",
    "updated_at": "timestamp",
    "progress": {
      "status": "completed",
      "progress_percentage": 100,
      "time_spent": 15,
      "completed_at": "timestamp",
      "last_accessed_at": "timestamp"
    }
  }
}
```

---

#### 3. Training Progress

##### Get User Progress
```
GET /api/training/progress
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)
  - section_id: string (optional)

Response:
{
  "success": true,
  "data": {
    "overall": {
      "total_materials": 20,
      "completed_materials": 15,
      "in_progress_materials": 3,
      "mandatory_completed": 8,
      "total_mandatory": 10,
      "overall_progress": 75
    },
    "sections": [
      {
        "section_id": "uuid",
        "section_title": "string",
        "total": 5,
        "completed": 3,
        "percentage": 60
      }
    ],
    "materials": [
      {
        "material_id": "uuid",
        "section_id": "uuid",
        "status": "completed",
        "progress_percentage": 100,
        "time_spent": 15,
        "completed_at": "timestamp",
        "last_accessed_at": "timestamp"
      }
    ]
  }
}
```

##### Start Material
```
POST /api/training/progress/start
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "user_id": "uuid",
  "material_id": "uuid",
  "section_id": "uuid" // optional
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "in_progress",
    "progress_percentage": 0,
    "time_spent": 0,
    "last_accessed_at": "timestamp"
  }
}
```

##### Update Progress
```
PUT /api/training/progress/:progressId
Headers:
  - Content-Type: application/json
Body:
{
  "progress_percentage": 50,
  "time_spent": 8
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "in_progress",
    "progress_percentage": 50,
    "time_spent": 8,
    "last_accessed_at": "timestamp"
  }
}
```

##### Mark Complete
```
POST /api/training/progress/complete
Headers:
  - Content-Type: application/json
Body:
{
  "tenant_id": "uuid",
  "user_id": "uuid",
  "material_id": "uuid",
  "section_id": "uuid" // optional
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "completed",
    "progress_percentage": 100,
    "time_spent": 15,
    "completed_at": "timestamp",
    "last_accessed_at": "timestamp"
  }
}
```

##### Get Last Accessed Material
```
GET /api/training/progress/last-accessed
Query Parameters:
  - tenant_id: string (required)
  - user_id: string (required)

Response:
{
  "success": true,
  "data": {
    "material_id": "uuid",
    "material_title": "string",
    "section_id": "uuid",
    "section_title": "string",
    "last_accessed_at": "timestamp",
    "progress_percentage": 45
  }
}
```

---

## Data Models

### TrainingSection
```typescript
interface TrainingSection {
  id: string;
  tenant_id: string;
  title: string;
  description: string;
  category: string;
  thumbnail_url?: string;
  thumbnail_type?: 'image' | 'video';
  status: 'Active' | 'Archived';
  order: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  training_count?: number; // Computed field
}
```

### TrainingMaterial
```typescript
interface TrainingMaterial {
  id: string;
  tenant_id: string;
  section_id?: string; // NULL for standalone materials
  title: string;
  type: 'video' | 'document' | 'presentation' | 'quiz';
  file_url: string;
  file_size: number;
  duration?: string;
  status: 'Active' | 'Archived';
  mandatory: boolean;
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}
```

### TrainingProgress
```typescript
interface TrainingProgress {
  id: string;
  tenant_id: string;
  user_id: string;
  material_id: string;
  section_id?: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_percentage: number;
  time_spent: number;
  completed_at?: string;
  last_accessed_at: string;
  created_at: string;
  updated_at: string;
}
```

### SectionProgress
```typescript
interface SectionProgress {
  total: number;
  completed: number;
  percentage: number;
}
```

### OverallStats
```typescript
interface OverallStats {
  total_materials: number;
  completed_materials: number;
  in_progress_materials: number;
  mandatory_completed: number;
  total_mandatory: number;
  overall_progress: number;
}
```

---

## File Upload Specifications

### Supported File Types

**Videos:**
- MP4, WebM, MOV
- Max size: 500MB
- Recommended: 1080p or lower

**Documents:**
- PDF
- Max size: 50MB

**Presentations:**
- PPTX, PPT
- Max size: 100MB

**Quizzes:**
- JSON format
- Max size: 5MB

**Thumbnails:**
- JPG, PNG, WebP
- Max size: 5MB
- Recommended: 16:9 aspect ratio, minimum 1280x720

### File Storage

- Use AWS S3 or similar cloud storage
- Organize files by tenant: `{tenant_id}/training/{type}/{filename}`
- Generate unique filenames to prevent conflicts
- Implement CDN for faster delivery

---

## Frontend Pages

### Admin Pages

1. **Training Management** (`/dnc/admin/training-management`)
   - View all training sections
   - Add/Edit/Delete sections
   - Drag-and-drop reordering
   - View standalone materials
   - Add materials directly

2. **Section Details** (`/dnc/admin/training-management/[sectionId]`)
   - View section details
   - Manage materials within section
   - Add/Edit/Delete materials
   - Drag-and-drop material reordering
   - Material file upload

### Agent Pages

1. **Training Dashboard** (`/dnc/agent/training`)
   - View overall progress
   - View training sections
   - View standalone materials
   - Search and filter
   - Achievement badges

2. **Section Details** (`/dnc/agent/training/[sectionId]`)
   - View section materials
   - Track progress
   - Start/complete materials

3. **Material Details** (`/dnc/agent/training/material/[materialId]`)
   - View standalone material details
   - Track progress
   - Mark as complete
   - Download material

---

## Key Features

### Admin Features
- Create and manage training sections
- Upload and organize training materials
- Assign materials to sections or keep standalone
- Drag-and-drop reordering for sections and materials
- Section and material archiving
- File upload with progress tracking
- Thumbnail management

### Agent Features
- View available training sections and materials
- Track individual and overall progress
- Mark materials as complete
- View achievement badges
- Continue learning from last accessed material
- Download materials for offline viewing

### Progress Tracking
- Real-time progress updates
- Time spent tracking
- Completion timestamps
- Mandatory material tracking
- Section-level progress aggregation

---

## Security Considerations

1. **Tenant Isolation**: All queries must include tenant_id to ensure data isolation
2. **Role-Based Access**: Admin APIs require admin role, Agent APIs require agent role
3. **File Validation**: Validate file types and sizes before upload
4. **Rate Limiting**: Implement rate limiting on file upload endpoints
5. **Authentication**: All endpoints require valid JWT token
6. **Authorization**: Verify user has access to requested tenant's data

---

## Future Enhancements

1. **Training Attendance**: Track attendance for in-person training sessions
2. **Quiz Results**: Store and display quiz scores
3. **Certificates**: Generate completion certificates
4. **Notifications**: Send reminders for mandatory training
5. **Analytics**: Advanced reporting and analytics dashboard
6. **Bulk Operations**: Bulk upload materials, bulk assign to sections
7. **Versioning**: Track material versions and updates
8. **Comments**: Allow agents to comment on materials
9. **Ratings**: Allow agents to rate materials
10. **Recommendations**: Suggest materials based on progress

---

## Notes

- All timestamps should be in UTC
- Use UUID v4 for all ID fields
- Implement soft delete for sections and materials (status = 'Archived')
- Use database transactions for operations that affect multiple tables
- Implement proper error handling and validation
- Log all CRUD operations for audit trail
- Cache frequently accessed data (sections, materials) for performance
