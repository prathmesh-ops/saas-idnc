# Agents Page Pagination Integration

## Overview
Added full pagination support to the DNC Agents management page with proper API integration matching the actual response structure.

## API Response Structure
```json
{
  "success": true,
  "data": [
    {
      "id": "15",
      "first_name": "John",
      "last_name": "Doe",
      "email": "agent@example.com",
      "phone": "+1 (555) 123-4567",
      "is_active": true,
      "created_at": "2025-11-05T17:11:58.829Z",
      "updated_at": "2025-11-05T17:11:58.829Z",
      "role_name": "Agent",
      "role_code": "agent",
      "name": "John Doe"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 100,
    "total": 1,
    "totalPages": 1
  }
}
```

## Changes Made

### 1. Service Layer (`services/dncAgentsService.ts`)
- **Updated `Agent` interface** to match API response:
  - Changed `id` from `number` to `string`
  - Replaced `agent_id` and `agent_name` with `first_name`, `last_name`, `name`
  - Changed `status` to `is_active` boolean
  - Added `role_name` and `role_code` fields
  - Removed `total_entries`, `last_activity`, `compliance_accepted` (not in API)

- **Updated `AgentsListResponse` interface**:
  ```typescript
  {
    success: boolean;
    data: Agent[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }
  ```

- **Updated `getAgents()` method**:
  - Now accepts `page` and `limit` parameters
  - Returns `response.data` instead of `response`
  - Properly extracts pagination info

- **Updated `getAgentStats()` method**:
  - Uses `is_active` instead of `status`
  - Uses `pagination.total` for total count
  - Sets `totalEntries` and `averageEntries` to 0 (not provided by API yet)

### 2. Page Component (`app/dnc/admin/agents/page.tsx`)

#### Added Pagination State
```typescript
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [totalAgents, setTotalAgents] = useState(0);
const [pageLimit] = useState(10);
```

#### Updated Data Fetching
- `fetchAgents()` now passes `currentPage` and `pageLimit` to API
- Maps API response fields correctly:
  - `agent_name`: `${first_name} ${last_name}`
  - `status`: `is_active ? "active" : "inactive"`
  - `agent_id`: Uses `id` from API
- Stores pagination metadata from API response
- Re-fetches when `currentPage` changes

#### Added Pagination UI
- **Table Header**: Shows "Showing X to Y of Z agents"
- **Pagination Controls**: 
  - Previous/Next buttons with chevron icons
  - Disabled states when at first/last page
  - Page indicator "Page X of Y"
  - Located at bottom of table

#### Updated Statistics
- `totalAgents` now uses `totalAgents` from pagination instead of array length
- Other stats calculated from current page data only

## Features

### Pagination Controls
- **Previous Button**: Navigate to previous page (disabled on page 1)
- **Next Button**: Navigate to next page (disabled on last page)
- **Page Indicator**: Shows current page and total pages
- **Record Counter**: Shows range of records being displayed

### Data Mapping
The component maps API response to internal interface:
```typescript
{
  id: agent.id.toString(),
  agent_id: agent.id,
  agent_name: `${agent.first_name} ${agent.last_name}`,
  email: agent.email,
  phone: agent.phone || "-",
  total_entries: 0, // Not provided by API yet
  last_activity: agent.updated_at,
  status: agent.is_active ? "active" : "inactive",
  compliance_accepted: false, // Not provided by API yet
  created_at: agent.created_at,
  updated_at: agent.updated_at,
}
```

### Filtering
- Client-side filtering applies to current page only
- Search works across name, email, and agent ID
- Status filter works with active/inactive
- Date range filter uses `updated_at` as last activity

## Configuration
- **Default Page Size**: 10 agents per page
- **API Endpoint**: `/agents?page={page}&limit={limit}`
- **Auto-refresh**: Triggers on page change

## Notes
- Statistics (Active/Inactive counts) are calculated from current page only
- Total agents count comes from API pagination metadata
- Some fields (`total_entries`, `compliance_accepted`) are set to default values as API doesn't provide them yet
- Filtering is client-side and only affects the current page of results

## Future Enhancements
- Add server-side search/filtering
- Add page size selector (10, 25, 50, 100)
- Add jump-to-page input
- Display total active/inactive counts from dedicated stats endpoint
- Add loading states during page transitions
