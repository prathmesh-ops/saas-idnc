# Agent Permission Management Issues

## Dashboard & Statistics Issues

### 1. Agent Dashboard Count Issue
**Issue:** "Agent-Dashboard-Number Verified and Recent Verification summary card count increase when agent add a new entry instead of after number verifications"

**Priority:** High
**Description:** The dashboard statistics are incorrectly incrementing when entries are added, rather than when numbers are actually verified.

**Expected Behavior:** 
- "Number Verified" count should only increase after successful verification
- "Recent Verification" should only count actual verifications, not entry additions

**Files to Check:**
- `app/dnc/dashboard/page.tsx` - Dashboard statistics logic
- `app/dnc/agent/verify/page.tsx` - Verification process
- Redux reducers for verification counts

---

### 2. Organization Admin Activity Logs Count Issue
**Issue:** "Organization Admin-Activity Logs-Active Today summary display wrong active today count. it display 2 when only 1 agent active today"

**Priority:** Medium
**Description:** The active today count in activity logs is showing incorrect numbers.

**Expected Behavior:** Should accurately reflect the actual number of active agents for the current day.

**Files to Check:**
- Activity logs component
- Agent activity tracking logic
- Date/time filtering for "today" activities

---

## Search & Filtering Issues

### 3. Search Functionality Issue
**Issue:** "Organization Admin-Activity Logs-Filters & Search-search functionality does not display when number is created activity while entering number in search"

**Priority:** Medium
**Description:** Search is not returning results for number creation activities.

**Expected Behavior:** Search should find and display all activities including number creation.

**Files to Check:**
- Activity logs search implementation
- Search indexing for activity types
- Filter logic for different activity types

---

## Permission Enforcement Issues

### 4. Agent Access Without Permissions
**Issue:** "Agent -When Admin did not given any permission to agent still redirected to dashboard and able to quick actions activities"

**Priority:** Critical
**Description:** Agents can access dashboard and perform actions without having the required permissions.

**Expected Behavior:** Agents without dashboard permissions should be denied access or redirected to a restricted page.

**Files to Check:**
- Route protection logic
- Permission checking middleware
- Dashboard access control

---

### 5. Quick Actions Permission Bypass
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions- if Admin give dashboard permissions to agent and agent can able to do Verify Number,Add to IDNC,Bulk Upload,My Entries without permissions by clicking on quick actions"

**Priority:** Critical
**Description:** Quick actions are not properly checking individual permissions.

**Expected Behavior:** Each quick action should require its specific permission regardless of dashboard access.

**Files to Check:**
- Quick action components
- Permission validation for each action
- Dashboard quick action buttons

---

### 6. Recent Activity Shortcuts Permission Bypass
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-Newly created agent with only Dashboard and View Own Activity permissions is still able to Verify Number and Add Entry without those permissions through Recent Activity shortcuts"

**Priority:** Critical
**Description:** Recent activity shortcuts are bypassing permission checks.

**Expected Behavior:** All shortcuts should validate permissions before allowing actions.

**Files to Check:**
- Recent activity component
- Shortcut permission validation
- Activity-based action triggers

---

## UI/Label Issues

### 7. DNC Label Update Required
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-Change all ""DNC"" labels to ""IDNC"""

**Priority:** Low
**Description:** UI labels need to be updated from DNC to IDNC.

**Expected Behavior:** All references should use IDNC terminology.

**Files to Check:**
- Permission management UI
- Labels and text throughout the application
- Permission names and descriptions

---

## Missing Functionality

### 8. Delete DNC Entry Feature Missing
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-""Delete DNC Entry"" is not working. currently no delete feature is provided"

**Priority:** Medium
**Description:** Delete functionality for DNC entries is not implemented.

**Expected Behavior:** Should provide a way to delete DNC entries with proper permission checks.

**Files to Check:**
- DNC entry management
- Delete API endpoints
- Permission integration

---

## Permission Validation Issues

### 9. Export Permission Bypass
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-Agent able to export entries without ""Export Entries"" permissions."

**Priority:** High
**Description:** Export functionality is not checking permissions properly.

**Expected Behavior:** Export should require explicit "Export Entries" permission.

**Files to Check:**
- Export functionality
- Permission validation before export
- Export API endpoints

---

### 10. Reset Password Permission Bypass
**Issue:** "Agent-Agent Able to reset password without having "Reset Password" permission"

**Priority:** High
**Description:** Password reset is not checking permissions.

**Expected Behavior:** Password reset should require "Reset Password" permission.

**Files to Check:**
- Password reset functionality
- Permission validation
- Password reset API

---

### 11. Verification History Permissions Not Working
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-""View Verification History"" and ""View Own Verifications Only"" permissions are not working.count still visible of verifications on dashboard without giving these two permissions"

**Priority:** High
**Description:** Verification history permissions are not being enforced.

**Expected Behavior:** 
- Without "View Verification History" - no verification data should be shown
- Without "View Own Verifications Only" - should only show user's own verifications

**Files to Check:**
- Dashboard verification display
- Permission checks for verification data
- Data filtering based on permissions

---

### 12. Activity Permissions Not Working
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-""View Activity"",""Export Activity"",""Filter By User"" ""Filter By Date"" permission not working"

**Priority:** High
**Description:** Activity-related permissions are not being enforced.

**Expected Behavior:** Each activity feature should require its specific permission.

**Files to Check:**
- Activity management components
- Permission validation for each activity feature
- Activity filtering logic

---

## Permission Session Issues

### 13. Permission Changes Not Reflected
**Issue:** "Agent-When Organization Admin removed any permission of any functionality and that agent is logged in he can use that functionlaity until refresh."

**Priority:** High
**Description:** Permission changes are not reflected until page refresh.

**Expected Behavior:** Permission changes should take effect immediately or require re-authentication.

**Files to Check:**
- Permission caching
- Session management
- Real-time permission updates

---

## Unnecessary Permission Sections

### 14. DNC Compliance Permission Section
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-DNC Compliance Permission Section not required as View Compliance and Accept Terms is compulsory for every agents"

**Priority:** Low
**Description:** DNC Compliance section is redundant since compliance is mandatory.

**Expected Behavior:** Remove or simplify this section since compliance is required for all agents.

**Files to Check:**
- Permission management UI
- Permission sections configuration
- Compliance requirement logic

---

### 15. Federal Registry Permission Section
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-Federal Registry permission section not required for agent"

**Priority:** Low
**Description:** Federal Registry permissions are not relevant for agents.

**Expected Behavior:** Remove Federal Registry section from agent permissions.

**Files to Check:**
- Agent permission sections
- Permission role definitions
- UI permission management

---

### 16. Internal Registry Permission Section
**Issue:** "Organization Admin-Agent Management-Action Buttons-Manage Permissions-Internal Registry permission section is not required for agent"

**Priority:** Low
**Description:** Internal Registry permissions are not relevant for agents.

**Expected Behavior:** Remove Internal Registry section from agent permissions.

**Files to Check:**
- Agent permission sections
- Permission role definitions
- UI permission management

---

## Implementation Priority

### Critical (Fix Immediately)
1. Agent access without permissions (#4)
2. Quick actions permission bypass (#5)
3. Recent activity shortcuts permission bypass (#6)
4. Export permission bypass (#9)
5. Reset password permission bypass (#10)
6. Verification history permissions (#11)
7. Activity permissions (#12)
8. Permission session updates (#13)

### High (Fix Soon)
1. Dashboard count issue (#1)
2. Search functionality (#3)

### Medium (Fix Later)
1. Activity logs count (#2)
2. Delete DNC entry feature (#8)

### Low (UI/Label Fixes)
1. DNC to IDNC labels (#7)
2. Remove unnecessary permission sections (#14, #15, #16)

---

## Testing Checklist

- [ ] Test agent access with no permissions
- [ ] Test each permission individually
- [ ] Test quick actions with/without permissions
- [ ] Test dashboard statistics accuracy
- [ ] Test search functionality for all activity types
- [ ] Test permission changes during active session
- [ ] Test export functionality with/without permissions
- [ ] Test verification history permissions
- [ ] Test activity filtering permissions
- [ ] Test password reset permissions
