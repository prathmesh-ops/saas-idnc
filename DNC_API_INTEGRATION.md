# DNC Platform API Integration Documentation

## Overview
Complete API integration for the DNC (Do Not Call) platform with authentication, agents management, internal DNC registry, and dashboard functionality.

## API Base URL
```
https://api-idnc.onpointsoft.com/api/v1
```

## Services Created

### 1. **dncAuthService.ts** - Authentication Service
Handles user authentication and registration.

#### Endpoints:
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh access token

#### Methods:
```typescript
login(credentials: { email, password }): Promise<LoginResponse>
register(data: { fullName, email, password, organizationName }): Promise<LoginResponse>
logout(): void
getCurrentUser(): User | null
getAccessToken(): string | null
isAuthenticated(): boolean
refreshToken(): Promise<string>
```

#### Response Structure:
```json
{
  "access_token": "JWT_TOKEN",
  "refresh_token": "REFRESH_TOKEN",
  "expires_in": 3600,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role_id": 2,
    "role_code": "organization_admin",
    "organization_id": 1,
    "organization_name": "Company Name",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890",
    "status": "active",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

---

### 2. **dncAgentsService.ts** - Agents Management Service
Manages agents within the organization.

#### Endpoints:
- `GET /agents?page=1&limit=100` - List all agents
- `GET /agents/:id` - Get single agent
- `POST /agents` - Create new agent
- `PATCH /agents/:id` - Update agent
- `DELETE /agents/:id` - Delete/deactivate agent

#### Methods:
```typescript
getAgents(page?: number, limit?: number): Promise<AgentsListResponse>
getAgentById(id: number): Promise<Agent>
createAgent(data: CreateAgentRequest): Promise<Agent>
updateAgent(id: number, data: UpdateAgentRequest): Promise<Agent>
deleteAgent(id: number): Promise<void>
getAgentStats(): Promise<AgentStats>
```

#### Agent Interface:
```typescript
interface Agent {
  id: number;
  agent_id: string;
  agent_name: string;
  email: string;
  phone?: string;
  total_entries: number;
  last_activity: string;
  status: "active" | "inactive";
  compliance_accepted: boolean;
  created_at: string;
  updated_at: string;
}
```

---

### 3. **dncInternalService.ts** - Internal DNC Registry Service
Manages internal Do Not Call entries.

#### Endpoints:
- `GET /dnc-entries?page=1&limit=100` - List all DNC entries
- `GET /dnc-entries/:id` - Get single DNC entry
- `POST /dnc-entries/verify` - Verify if number is in DNC
- `POST /dnc-entries` - Create new DNC entry
- `PATCH /dnc-entries/:id` - Update DNC entry
- `DELETE /dnc-entries/:id` - Delete DNC entry
- `POST /dnc-entries/bulk-upload` - Bulk upload entries
- `GET /dnc-entries/export` - Export entries to CSV

#### Methods:
```typescript
getEntries(page?: number, limit?: number): Promise<DNCEntriesListResponse>
getEntryById(id: number): Promise<DNCEntry>
verifyNumber(phoneNumber: string): Promise<{ is_dnc: boolean; entry?: DNCEntry }>
createEntry(data: CreateDNCEntryRequest): Promise<DNCEntry>
updateEntry(id: number, data: UpdateDNCEntryRequest): Promise<DNCEntry>
deleteEntry(id: number): Promise<void>
bulkUpload(data: BulkUploadRequest): Promise<BulkUploadResponse>
getDNCStats(): Promise<DNCStats>
exportToCSV(): Promise<Blob>
```

#### DNC Entry Interface:
```typescript
interface DNCEntry {
  id: number;
  consumer_name?: string;
  first_name?: string;
  last_name?: string;
  phone_number: string;
  email?: string;
  added_by: string;
  agent_id?: number;
  date_added: string;
  status: "active" | "removed";
  removed_at?: string;
  created_at: string;
  updated_at: string;
}
```

---

### 4. **dncDashboardService.ts** - Dashboard Service
Provides dashboard statistics and analytics.

#### Endpoints:
- `GET /dashboard/admin` - Admin dashboard data
- `GET /dashboard/agent` - Agent dashboard data
- `GET /dashboard/compliance` - Compliance statistics
- `GET /dashboard/activity?page=1&limit=20` - Activity logs
- `GET /dashboard/analytics?period=7days` - Analytics data

#### Methods:
```typescript
getAdminDashboard(): Promise<DashboardData>
getAgentDashboard(): Promise<AgentDashboardData>
getComplianceStats(): Promise<ComplianceStats>
getActivityLogs(page?: number, limit?: number): Promise<ActivityLogsResponse>
getAnalytics(period?: '7days' | '30days' | '90days'): Promise<AnalyticsData>
```

---

## Pages Integrated

### 1. **Login Page** (`/dnc/login/page.tsx`)
- ✅ Real API authentication
- ✅ Token storage in localStorage
- ✅ Role-based redirection
- ✅ Error handling with toast notifications
- ✅ Remember me functionality

### 2. **Register Page** (`/dnc/register/page.tsx`)
- ✅ Real API registration
- ✅ Organization creation
- ✅ Automatic login after registration
- ✅ Form validation
- ✅ Error handling

### 3. **Admin Dashboard** (`/dnc/admin/dashboard/page.tsx`)
- ✅ Real-time statistics from API
- ✅ Total agents, entries, active today
- ✅ Compliance rate tracking
- ✅ Error handling with fallback

### 4. **Agents Management** (`/dnc/admin/agents/page.tsx`)
- ✅ List all agents with pagination
- ✅ Create new agents
- ✅ Update agent details
- ✅ Disable/activate agents
- ✅ Real-time statistics
- ✅ Search and filter functionality
- ✅ Toast notifications for all actions

### 5. **Internal DNC** (`/dnc/admin/internal-dnc/page.tsx`)
- ✅ List all DNC entries
- ✅ Fetch entries from API
- ✅ Load agents for filtering
- ✅ Statistics calculation
- ✅ Error handling

---

## Authentication Flow

1. **Login**:
   - User enters credentials
   - API call to `/auth/login`
   - Store `access_token`, `refresh_token`, and `user` in localStorage
   - Redirect based on `role_code`

2. **Token Management**:
   - Access token stored in localStorage
   - Automatically added to all API requests via interceptor
   - Auto-refresh on 401 errors
   - Logout clears all tokens

3. **Role-Based Access**:
   - `super_admin` → Super Admin routes
   - `organization_admin` → Organization Admin routes (`/dnc/admin/*`)
   - `agent` → Agent routes (`/dnc/agent/*`)

---

## API Wrapper (`services/api.ts`)

Enhanced with proper TypeScript typing:

```typescript
const api = {
  get: async <T>(url: string, config?: any) => response.data,
  post: async <T>(url: string, data?: any, config?: any) => response.data,
  put: async <T>(url: string, data?: any, config?: any) => response.data,
  patch: async <T>(url: string, data?: any, config?: any) => response.data,
  delete: async <T>(url: string, config?: any) => response.data,
};
```

All URLs are automatically prefixed with `/api/v1`.

---

## Error Handling

All services include comprehensive error handling:

```typescript
try {
  const response = await api.get('/endpoint');
  return response;
} catch (error: any) {
  throw new Error(error.response?.data?.message || 'Operation failed');
}
```

Components display errors using:
- Toast notifications for user feedback
- Console logging for debugging
- Fallback UI states for failed requests

---

## Testing Credentials

Based on API documentation:

```
Email: Prathmesh@yopmail.com
Password: Admin@123
```

Or:

```
Email: vinayak.onpoint@gmail.com
Password: Admin@123
```

---

## Next Steps

### Recommended Enhancements:

1. **Add CRUD operations for Internal DNC**:
   - Create entry handler
   - Update entry handler
   - Delete entry handler
   - Bulk upload handler

2. **Implement Activity Logs**:
   - Fetch from `/dashboard/activity`
   - Display in dashboard

3. **Add Analytics Charts**:
   - Use `/dashboard/analytics` endpoint
   - Visualize trends

4. **Password Management**:
   - Add password field to agent creation form
   - Implement forgot password flow

5. **Export Functionality**:
   - CSV export for agents
   - CSV export for DNC entries

6. **Real-time Updates**:
   - WebSocket integration for live updates
   - Polling for dashboard refresh

---

## File Structure

```
services/
├── api.ts                    # Base API client with interceptors
├── dncAuthService.ts         # Authentication service
├── dncAgentsService.ts       # Agents management service
├── dncInternalService.ts     # Internal DNC registry service
└── dncDashboardService.ts    # Dashboard & analytics service

app/dnc/
├── login/page.tsx            # ✅ API integrated
├── register/page.tsx         # ✅ API integrated
└── admin/
    ├── dashboard/page.tsx    # ✅ API integrated
    ├── agents/page.tsx       # ✅ API integrated
    └── internal-dnc/page.tsx # ✅ API integrated
```

---

## Notes

- All services use dynamic imports to avoid SSR issues
- Token refresh is automatic via API interceptor
- All timestamps are in ISO 8601 format
- Phone numbers should be in E.164 format
- Pagination defaults: page=1, limit=100
- All API responses follow consistent structure

---

## Support

For API issues or questions:
- Check API documentation at the base URL
- Review console logs for detailed error messages
- Verify token validity and expiration
- Ensure proper role permissions for endpoints
