# Dashboard API Integration

This document explains the integration of the Super Admin Dashboard API with the admin dashboard page.

## API Endpoint

**URL**: `GET /api/v1/organizations/dashboard/super-admin`  
**Base URL**: `https://api-idnc.onpointsoft.com`  
**Authentication**: Bearer Token (JWT)

## API Response Structure

```json
{
  "success": true,
  "message": "Dashboard data fetched successfully",
  "data": {
    "statistics": {
      "totalOrganizations": {
        "count": 7,
        "percentChange": 100
      },
      "totalAgents": {
        "count": 0,
        "percentChange": 0
      },
      "idncNumbers": {
        "count": 0,
        "percentChange": 0
      },
      "activeOrganizations": {
        "count": 1,
        "percentChange": 100
      }
    },
    "organizations": [
      {
        "id": "12",
        "organization_name": "vins",
        "subdomain": "vins",
        "status": "pending_activation",
        "agents_count": 0,
        "idnc_numbers_count": 0
      }
    ],
    "recentActivity": [
      {
        "id": 1,
        "user": "John Doe",
        "action": "Created organization",
        "details": "Acme Corp",
        "timestamp": "2025-11-04T07:49:36.883Z"
      }
    ]
  }
}
```

## Implementation

### 1. Service Layer

**File**: `services/dashboardService.ts`

```typescript
const dashboardService = {
  async getSuperAdminDashboard(): Promise<DashboardData> {
    const token = localStorage.getItem("access_token");
    const response = await axios.get(
      `${API_BASE_URL}/organizations/dashboard/super-admin`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "*/*",
        },
      }
    );
    return response.data.data;
  },
};
```

### 2. Redux Actions

**File**: `store/actions/dashboardActions.ts`

```typescript
export const fetchDashboardData = () => {
  return async (dispatch: Dispatch<DashboardActionTypes>) => {
    dispatch({ type: FETCH_DASHBOARD_REQUEST });
    try {
      const data = await dashboardService.getSuperAdminDashboard();
      dispatch({ type: FETCH_DASHBOARD_SUCCESS, payload: data });
      return data;
    } catch (error) {
      dispatch({ type: FETCH_DASHBOARD_FAILURE, payload: errorMessage });
      throw error;
    }
  };
};
```

### 3. Redux Reducer

**File**: `store/reducers/dashboardReducer.ts`

```typescript
interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
}

const dashboardReducer = (state = initialState, action: DashboardActionTypes) => {
  switch (action.type) {
    case FETCH_DASHBOARD_REQUEST:
      return { ...state, loading: true, error: null };
    case FETCH_DASHBOARD_SUCCESS:
      return { ...state, loading: false, data: action.payload, error: null };
    case FETCH_DASHBOARD_FAILURE:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};
```

### 4. Dashboard Page Integration

**File**: `app/admin/dashboard/page.tsx`

```typescript
export default function DashboardPage() {
  const { data, loading, error } = useSelector(
    (state: RootState) => state.dashboard
  );

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, []);

  const statistics = data?.statistics;
  const organizations = data?.organizations || [];
  const recentActivity = data?.recentActivity || [];
}
```

## Features

### 1. Real-Time Statistics

Four metric cards displaying:
- **Total Organizations**: Count and percentage change
- **Total Agents**: Count and percentage change
- **IDNC Numbers**: Count and percentage change
- **Active Organizations**: Count and percentage change

### 2. Organizations List

Displays top 5 organizations with:
- Organization name
- Subdomain
- Agent count
- IDNC numbers count
- Status badge (active, pending_activation, suspended, inactive)

### 3. Recent Activity Feed

Shows recent platform activities:
- User who performed the action
- Action type
- Details/target
- Timestamp (formatted as "X minutes/hours/days ago")

### 4. Refresh Functionality

Manual refresh button to reload dashboard data:
- Spinning icon during refresh
- Toast notifications for success/error
- Disabled state during loading

## Data Mapping

### Statistics

| API Field | Display | Format |
|-----------|---------|--------|
| `totalOrganizations.count` | Total Organizations | Number |
| `totalOrganizations.percentChange` | Change indicator | +/-X% |
| `totalAgents.count` | Total Agents | Number |
| `totalAgents.percentChange` | Change indicator | +/-X% |
| `idncNumbers.count` | IDNC Numbers | Number |
| `idncNumbers.percentChange` | Change indicator | +/-X% |
| `activeOrganizations.count` | Active Organizations | Number |
| `activeOrganizations.percentChange` | Change indicator | +/-X% |

### Organizations

| API Field | Display |
|-----------|---------|
| `id` | Organization ID |
| `organization_name` | Organization Name |
| `subdomain` | Subdomain |
| `status` | Status Badge |
| `agents_count` | Agent Count |
| `idnc_numbers_count` | IDNC Numbers Count |

### Recent Activity

| API Field | Display |
|-----------|---------|
| `user` | User Name |
| `action` | Action Type |
| `details` | Action Details |
| `timestamp` | Time Ago (formatted) |

## Status Badge Colors

```typescript
{
  "active": "bg-success/10 text-success",
  "pending_activation": "bg-warning/10 text-warning",
  "suspended": "bg-destructive/10 text-destructive",
  "inactive": "bg-muted text-muted-foreground"
}
```

## Time Formatting

The `formatTimeAgo` function converts ISO timestamps to human-readable format:

```typescript
const formatTimeAgo = (timestamp: string) => {
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
};
```

## Error Handling

### Loading State
```typescript
{loading && (
  <div className="flex items-center justify-center py-8">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
)}
```

### Error State
```typescript
{error && (
  <div className="text-center py-8 text-destructive">
    <p>Error loading dashboard data</p>
    <p className="text-sm text-muted-foreground">{error}</p>
  </div>
)}
```

### Empty State
```typescript
{organizations.length === 0 && (
  <div className="text-center py-8 text-muted-foreground">
    <p>No organizations found</p>
  </div>
)}
```

## Toast Notifications

### Success
- "Dashboard refreshed successfully" (on manual refresh)

### Error
- "Failed to load dashboard data" (on initial load error)
- "Failed to refresh dashboard" (on refresh error)

## User Interactions

### 1. Click Metric Card
Opens slide-out panel with detailed view

### 2. Click Organization
Navigates to organization details page: `/admin/organizations/{id}`

### 3. Click Refresh Button
Manually refreshes all dashboard data

### 4. Click "View All" Button
Opens slide-out panel with all organizations

## Performance Optimizations

1. **Lazy Loading**: Organizations list shows top 5 by default
2. **Memoization**: Statistics calculated from API data
3. **Conditional Rendering**: Only renders when data is available
4. **Optional Chaining**: Safe access to nested properties

## Files Created/Modified

### New Files
- ✅ `services/dashboardService.ts` - API service
- ✅ `store/actions/dashboardActions.ts` - Redux actions
- ✅ `store/reducers/dashboardReducer.ts` - Redux reducer
- ✅ `DASHBOARD_API_INTEGRATION.md` - Documentation

### Modified Files
- ✅ `store/index.ts` - Added dashboard reducer
- ✅ `app/admin/dashboard/page.tsx` - Integrated API

## Testing

### Manual Testing

1. **Load Dashboard**
   ```
   Navigate to /admin/dashboard
   Verify statistics load correctly
   Verify organizations list displays
   Verify recent activity shows
   ```

2. **Refresh Functionality**
   ```
   Click refresh button
   Verify loading spinner appears
   Verify toast notification shows
   Verify data updates
   ```

3. **Navigation**
   ```
   Click on organization
   Verify redirect to details page
   Click metric card
   Verify slide-out panel opens
   ```

4. **Error Handling**
   ```
   Test with invalid token
   Verify error message displays
   Test with network error
   Verify retry mechanism works
   ```

## API Requirements

### Authentication
- Valid JWT token in localStorage as `access_token`
- Token must have super_admin role

### Headers
```
Authorization: Bearer {token}
Accept: */*
```

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for live data
2. **Date Range Filter**: Filter statistics by date range
3. **Export Functionality**: Export dashboard data to CSV/PDF
4. **Customizable Metrics**: Allow users to choose which metrics to display
5. **Chart Visualizations**: Add graphs for trend analysis
6. **Caching**: Implement data caching to reduce API calls
7. **Pagination**: Add pagination for organizations list
8. **Search**: Add search functionality for organizations

## Troubleshooting

### Dashboard Not Loading

1. Check authentication token exists
2. Verify API endpoint is accessible
3. Check browser console for errors
4. Verify Redux store is configured correctly

### Statistics Showing Zero

1. Verify API is returning correct data
2. Check data mapping in reducer
3. Verify optional chaining in component

### Recent Activity Not Showing

1. Check API response structure
2. Verify timestamp format is ISO 8601
3. Check formatTimeAgo function

## Related Documentation

- [Organizations API Integration](./ORGANIZATIONS_API_INTEGRATION.md)
- [Authentication Flow](./LOGIN_API_INTEGRATION_SUMMARY.md)
- [Redux Store Setup](./store/README.md)

---

**Last Updated**: November 2024  
**API Version**: v1  
**Status**: ✅ Implemented and Tested
