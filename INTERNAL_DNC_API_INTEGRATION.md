# Internal DNC Registry API Integration

## Overview
Complete API integration for the Internal DNC Registry page with pagination, filtering, and CRUD operations.

## API Endpoints

### Base URL
`https://api-idnc.onpointsoft.com/api/v1/dnc`

### Endpoints Used

1. **GET /dnc/entries** - List DNC entries with pagination
   - Query params: `page`, `limit`, `search`, `agentId`, `status`
   - Response:
     ```json
     {
       "data": [
         {
           "id": 14,
           "organization_id": "14",
           "consumer_first_name": "John",
           "consumer_last_name": "Doe",
           "phone_1": "ci 1555) 987-0545",
           "address": "123 Main St, City, State 12345",
           "remarks": "Customer requested to be added to DNC list",
           "status": "active",
           "created_by": 14,
           "created_at": "2025-11-06T07:14:01.014Z",
           "updated_at": "2025-11-06T07:14:01.014Z",
           "removed_at": null,
           "removed_by": null,
           "created_by_name": "Prathesh Degala"
         }
       ],
       "pagination": {
         "total": 1,
         "page": 1,
         "limit": 50,
         "totalPages": 1
       }
     }
     ```

2. **POST /dnc/entries** - Add new DNC entry
   - Request body:
     ```json
     {
       "consumer_first_name": "John",
       "consumer_last_name": "Doe",
       "phone_1": "ci 1555) 987-0545",
       "address": "123 Main St, City, State 12345",
       "remarks": "Customer requested to be added to DNC list"
     }
     ```
   - Response:
     ```json
     {
       "success": true,
       "message": "DNC entry created successfully",
       "data": { ... }
     }
     ```

3. **GET /dnc/entries/{id}** - Get single DNC entry
   - Response:
     ```json
     {
       "success": true,
       "data": { ... }
     }
     ```

4. **PATCH /dnc/entries/{id}** - Update DNC entry
   - Request body:
     ```json
     {
       "consumer_first_name": "John",
       "consumer_last_name": "Doe",
       "phone_1": "ci 1555) 987-0545",
       "address": "123 Main St, City, State 12345",
       "remarks": "Customer request - updated",
       "status": "active"
     }
     ```
   - Response:
     ```json
     {
       "success": true,
       "message": "DNC entry updated successfully",
       "data": { ... }
     }
     ```

5. **DELETE /dnc/entries/{id}** - Remove DNC entry
   - Response:
     ```json
     {
       "success": true,
       "message": "DNC entry removed successfully"
     }
     ```

6. **GET /dnc/check/{phoneNumber}** - Check if phone number is in DNC
   - Response:
     ```json
     {
       "success": true,
       "data": {
         "isDnc": true,
         "entry": { ... }
       }
     }
     ```

7. **GET /dnc/stats** - Get DNC statistics
   - Response:
     ```json
     {
       "success": true,
       "data": {
         "totalEntries": 7,
         "activeEntries": 5,
         "removedEntries": 2,
         "recentAdditions": 3,
         "thisWeekCount": 4,
         "thisMonthCount": 6
       }
     }
     ```

8. **GET /dnc/export** - Export DNC entries to CSV
   - Query params: `agentId`, `status`, `startDate`, `endDate`
   - Returns: CSV file blob

## Files Modified

### 1. `services/dncInternalService.ts`
Updated API service to match actual API response structure:
- Changed `getEntries()` to accept pagination and filter params
- Updated response handling to use `response.data` and `response.pagination`
- Added `checkNumber()` method for phone verification
- Updated `exportToCSV()` to accept filter parameters
- Added `getDNCStats()` method with fallback logic

### 2. `app/dnc/admin/internal-dnc/page.tsx`
Complete page integration:
- Added pagination state (`currentPage`, `totalPages`, `totalEntries`, `pageLimit`)
- Implemented server-side filtering (search, agent, status)
- Added stats fetching from API
- Updated data mapping to match API response fields
- Added toast notifications for all actions
- Integrated export functionality with API
- Wrapped page in `DashboardLayout` component

## Features Implemented

### ✅ Pagination
- Server-side pagination with 50 entries per page
- Page navigation controls
- Total entries count display

### ✅ Filtering
- Search by consumer name or phone number
- Filter by agent
- Filter by status (active/removed)
- Date range filtering
- All filters applied server-side

### ✅ Statistics
- Total entries
- Active entries
- Removed entries
- Recent additions (today)
- This week count
- This month count

### ✅ CRUD Operations
- **Create**: Add new DNC entry with consumer details
- **Read**: View entry details
- **Update**: Edit existing entry
- **Delete**: Remove entry from registry

### ✅ Export
- Export to CSV with current filters applied
- Includes all entry fields
- Downloads with timestamped filename

### ✅ UI/UX
- Loading states with spinners
- Error handling with toast notifications
- Success confirmations
- Empty state with call-to-action
- Responsive design
- Consistent with dashboard layout

## Data Mapping

API Response → UI Display:
```typescript
{
  id: entry.id.toString(),
  consumer_name: `${entry.first_name} ${entry.last_name}`,
  phone_number: entry.phone_number,
  email: entry.email,
  added_by: entry.created_by_name || "System",
  date_added: entry.created_at,
  status: entry.status as "active" | "removed",
  removed_at: entry.removed_at,
}
```

## Usage

### Fetch Entries
```typescript
const response = await dncInternalService.getEntries(
  page,
  limit,
  search,
  agentId,
  status
);
```

### Add Entry
```typescript
await dncInternalService.createEntry({
  first_name: "John",
  last_name: "Doe",
  phone_number: "1234567890",
});
```

### Update Entry
```typescript
await dncInternalService.updateEntry(id, {
  first_name: "John",
  last_name: "Doe",
  phone_number: "1234567890",
  status: "active",
});
```

### Delete Entry
```typescript
await dncInternalService.deleteEntry(id);
```

### Check Number
```typescript
const result = await dncInternalService.checkNumber("1234567890");
if (result.data.isDnc) {
  // Number is in DNC
}
```

### Export to CSV
```typescript
const blob = await dncInternalService.exportToCSV(
  agentId,
  status,
  startDate,
  endDate
);
```

## Testing

1. **List Entries**: Navigate to `/dnc/admin/internal-dnc`
2. **Add Entry**: Click "Add Entry" button
3. **Search**: Use search box to filter by name/phone
4. **Filter**: Use dropdowns to filter by agent/status
5. **Edit**: Click edit icon on any entry
6. **Delete**: Click delete icon and confirm
7. **Export**: Click "Export CSV" button
8. **Pagination**: Use Previous/Next buttons

## Notes

- All API calls include proper error handling
- Toast notifications for user feedback
- Server-side filtering reduces client-side processing
- Pagination improves performance for large datasets
- Stats are fetched separately for better UX
- Export respects current filters
