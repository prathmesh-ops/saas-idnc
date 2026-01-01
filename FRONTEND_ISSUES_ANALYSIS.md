# Frontend Issues Analysis

This document outlines all frontend-related issues identified in the DNC SaaS application that need to be addressed.

## Authentication & Routing Issues

### 1. Application Suddenly gets log out without any pattern
- **Type**: Frontend session management
- **Priority**: High
- **Description**: Users are experiencing unexpected logouts without any clear pattern
- **Possible Causes**: 
  - Token expiration handling
  - Session timeout configuration
  - Network connectivity issues
- **Files to Check**: 
  - `services/authService.ts`
  - `middleware.ts`
  - Auth context providers

### 2. Organization Admin-After Refresh get automatically get to dashboard page
- **Type**: Frontend routing/persistence
- **Priority**: Medium
- **Description**: After page refresh, users are redirected to dashboard instead of staying on current page
- **Possible Causes**:
  - Missing route persistence
  - Incorrect redirect logic in auth flow
- **Files to Check**:
  - `middleware.ts`
  - Auth components
  - Router configuration

## Dashboard Issues

### 3. Organization Admin-Dashboard-Agent Activity-Agent Activity graph label should get changed and change the logic for that
- **Type**: Frontend chart configuration
- **Priority**: Medium
- **Description**: Agent activity graph labels need updating and logic improvement
- **Files to Check**:
  - `app/dnc/admin/dashboard/page.tsx` (Line ~430-450)
  - Chart configuration components

### 4. Organization Admin-Dashboard-Recent Activity-Recent Activity Should get refreshed automatically without manual refresh
- **Type**: Frontend auto-refresh implementation
- **Priority**: High
- **Description**: Recent activity section needs automatic refresh functionality
- **Implementation**: Add `setInterval` or WebSocket connection
- **Files to Check**:
  - `app/dnc/admin/dashboard/page.tsx` (Line ~544-576)

### 5. Organization Admin-Dashboard-Recent Activity-Recent Activity has too much empty space
- **Type**: Frontend UI layout
- **Priority**: Low
- **Description**: Recent activity section has excessive empty space
- **Files to Check**:
  - `app/dnc/admin/dashboard/page.tsx`
  - CSS styling for activity section

## Agent Management Issues

### 6. Organization Admin-Agent Management-Active Today Summary Card label should get changed
- **Type**: Frontend text label update
- **Priority**: Low
- **Description**: Update the label text for "Active Today" summary card
- **Files to Check**:
  - `app/dnc/admin/agents/page.tsx`
  - StatCard components

### 7. Organization Admin-Agent Management-Filters & Search should be in collapse
- **Type**: Frontend collapsible component
- **Priority**: Medium
- **Description**: Filters and search section should be collapsible
- **Implementation**: Add collapsible/accordion component
- **Files to Check**:
  - `app/dnc/admin/agents/page.tsx`
  - GlobalFilter component

### 8. Organization Admin-Agent Dashboard-Details Menu Page-User Set Filter and go to any agent detail page and press back to agent than filter gets automatically reset
- **Type**: Frontend state persistence
- **Priority**: High
- **Description**: Filter state is lost when navigating back from agent details
- **Implementation**: Persist filter state in localStorage or context
- **Files to Check**:
  - Agent detail pages
  - Filter state management

### 9. Organization Admin-Agent Management-All Agent-Compliance Display in "Pending" State even agent accepted the compliances
- **Type**: Frontend data mapping/logic
- **Priority**: High
- **Description**: Compliance status showing incorrectly as "Pending"
- **Files to Check**:
  - `app/dnc/admin/agents/page.tsx`
  - Agent data mapping logic
  - API response handling

### 10. Organization Admin-Agent Management-All Agents-Last Activity Does capture all activities
- **Type**: Frontend activity tracking logic
- **Priority**: Medium
- **Description**: Last activity column not showing all activity types
- **Files to Check**:
  - Activity tracking logic
  - Agent data structure

### 11. Organization Admin-Agent Management-All Agents-Remove Agent ID from agent list
- **Type**: Frontend table column removal
- **Priority**: Low
- **Description**: Remove Agent ID column from agents table
- **Files to Check**:
  - `app/dnc/admin/agents/page.tsx` (Table headers and body)

### 12. Organization Admin-Agent Management-All Agents-Bulk import & Add new agent buttons should need to shift at top
- **Type**: Frontend UI layout repositioning
- **Priority**: Medium
- **Description**: Move bulk import and add agent buttons to top of page
- **Files to Check**:
  - `app/dnc/admin/agents/page.tsx`
  - Button positioning layout

### 13. Organization Admin-Agent Management-All Agents-Change status in Activated / Deactivated
- **Type**: Frontend status toggle implementation
- **Priority**: Medium
- **Description**: Implement status toggle functionality
- **Files to Check**:
  - Agent status components
  - Status change handlers

### 14. Organization Admin-Agent Management-Active Agent percentage count should get hide
- **Type**: Frontend UI element hiding
- **Priority**: Low
- **Description**: Hide percentage count for active agents
- **Files to Check**:
  - StatCard components
  - Agent statistics display

## Search & Filter Issues

### 15. Organization Admin-Filters & Search-Search functionality does not work with phone number
- **Type**: Frontend search logic update
- **Priority**: High
- **Description**: Search functionality doesn't work with phone numbers
- **Files to Check**:
  - GlobalFilter component
  - Search implementation logic

### 16. Organization Admin-Agent Management-Remove Placeholder text "Search" from search field
- **Type**: Frontend placeholder removal
- **Priority**: Low
- **Description**: Remove "Search" placeholder text
- **Files to Check**:
  - Search input components
  - Input field configurations

### 17. Organization Admin-Internal DNC-Filters & Search should be in collapse
- **Type**: Frontend collapsible component
- **Priority**: Medium
- **Description**: Make filters and search collapsible in Internal DNC
- **Files to Check**:
  - Internal DNC page components
  - Filter components

### 18. Organization Admin-Internal DNC-IDNC Registry Entries- This line should be replaced "45 total entries in registry" into "45 total entries in internal registry"
- **Type**: Frontend text update
- **Priority**: Low
- **Description**: Update registry text to specify "internal registry"
- **Files to Check**:
  - Internal DNC page components
  - Text labels

### 19. Organization Admin-Internal DNC-Remove Placeholder text "Search" from search field
- **Type**: Frontend placeholder removal
- **Priority**: Low
- **Description**: Remove search placeholder in Internal DNC
- **Files to Check**:
  - Internal DNC search components

### 20. Organization Admin-Activity Logs-Remove Placeholder text "Search" from search field
- **Type**: Frontend placeholder removal
- **Priority**: Low
- **Description**: Remove search placeholder in Activity Logs
- **Files to Check**:
  - Activity Logs search components

## Activity Logs Issues

### 21. Organization Admin-Activity Logs-Peak Hour Activity-Why Only 1.00 to 23.00 hours displayed
- **Type**: Frontend chart data formatting
- **Priority**: Medium
- **Description**: Peak hour chart only shows 1.00-23.00 hours format
- **Files to Check**:
  - Activity Logs chart components
  - Data formatting logic

### 22. Organization Admin-Activity Logs-Daily Trends-Daily Trends Graph missing yesterday date
- **Type**: Frontend chart data handling
- **Priority**: Medium
- **Description**: Daily trends graph missing yesterday's data
- **Files to Check**:
  - Daily trends chart components
  - Data fetching logic

## Compliance Issues

### 23. Organization Admin-Compliance-Archived Functionality is not working
- **Type**: Frontend archive functionality
- **Priority**: High
- **Description**: Archive functionality not working in compliance section
- **Files to Check**:
  - `app/dnc/admin/compliance-terms/page.tsx`
  - Archive handlers

### 24. Organization Admin-Compliance-Acceptance Rate summary card display Static "0%"
- **Type**: Frontend calculation logic
- **Priority**: High
- **Description**: Acceptance rate showing static 0% instead of calculated value
- **Files to Check**:
  - Compliance statistics calculation
  - StatCard components

## Settings Issues

### 25. Organization Admin-Setting-Domain Access Control-Last Updated display "Invalid Date"
- **Type**: Frontend date formatting
- **Priority**: Medium
- **Description**: Last updated showing "Invalid Date" instead of proper date
- **Files to Check**:
  - Settings page components
  - Date formatting logic

## Agent Dashboard Issues

### 26. Agent-Dashboard-Search-If User Search Activity by phone number and reset the filter after that activities list did not reset automatically
- **Type**: Frontend filter reset logic
- **Priority**: Medium
- **Description**: Activity list doesn't reset after clearing phone number search
- **Files to Check**:
  - Agent dashboard search components
  - Filter reset logic

### 27. Agent-Dashboard-Hide percentage count on summary card
- **Type**: Frontend UI element hiding
- **Priority**: Low
- **Description**: Hide percentage count on agent dashboard summary cards
- **Files to Check**:
  - Agent dashboard components
  - StatCard configurations

### 28. Agent-My Entries-Filters & Search should be in collapse
- **Type**: Frontend collapsible component
- **Priority**: Medium
- **Description**: Make filters and search collapsible in My Entries
- **Files to Check**:
  - Agent My Entries page
  - Filter components

## Priority Summary

### High Priority (8 issues)
- Issue #4: Auto-refresh Recent Activity
- Issue #8: Filter state persistence
- Issue #9: Compliance status display
- Issue #15: Phone number search
- Issue #23: Archive functionality
- Issue #24: Acceptance rate calculation
- Issue #1: Unexpected logouts
- Issue #26: Filter reset logic

### Medium Priority (12 issues)
- Issue #2: Refresh redirect
- Issue #3: Agent Activity graph
- Issue #7: Collapsible filters (Agent Management)
- Issue #10: Last Activity tracking
- Issue #12: Button repositioning
- Issue #13: Status toggle
- Issue #17: Collapsible filters (Internal DNC)
- Issue #21: Peak Hour formatting
- Issue #22: Daily Trends data
- Issue #25: Invalid Date display
- Issue #28: Collapsible filters (My Entries)
- Issue #26: Filter reset logic

### Low Priority (8 issues)
- Issue #5: Empty space in Recent Activity
- Issue #6: Active Today label
- Issue #11: Remove Agent ID column
- Issue #14: Hide percentage count
- Issue #16: Remove search placeholder (Agent Management)
- Issue #18: Update registry text
- Issue #19: Remove search placeholder (Internal DNC)
- Issue #20: Remove search placeholder (Activity Logs)
- Issue #27: Hide percentage (Agent Dashboard)

## Implementation Notes

### Common Patterns Needed:
1. **Collapsible Components**: Create reusable collapsible filter component
2. **State Persistence**: Implement filter state persistence across navigation
3. **Auto-refresh**: Add automatic refresh for real-time data
4. **Search Enhancement**: Improve search to handle phone numbers and other fields
5. **Date Formatting**: Standardize date formatting across the application

### Files Frequently Mentioned:
- `app/dnc/admin/agents/page.tsx`
- `app/dnc/admin/dashboard/page.tsx`
- `app/dnc/admin/compliance-terms/page.tsx`
- GlobalFilter component
- StatCard component
- Search input components

## Next Steps

1. Prioritize high-priority issues affecting core functionality
2. Create reusable components for common patterns (collapsible filters)
3. Implement state management solutions for filter persistence
4. Add auto-refresh functionality for real-time data
5. Standardize search and date formatting across the application

---

*Last Updated: January 1, 2026*
*Total Issues: 28*
