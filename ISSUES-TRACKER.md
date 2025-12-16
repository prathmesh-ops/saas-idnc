# IDNC - Issues Tracker

**Last Updated:** December 16, 2025  
**Total Issues:** 52

---

## Table of Contents
- [Organization Admin - Internal DNC](#organization-admin---internal-dnc)
- [Organization Admin - Agent Management](#organization-admin---agent-management)
- [Organization Admin - Activity Log](#organization-admin---activity-log)
- [Organization Admin - Compliance](#organization-admin---compliance)
- [Organization Admin - Settings](#organization-admin---settings)
- [Agent - Number Verification](#agent---number-verification)
- [Agent - Add to IDNC](#agent---add-to-idnc)
- [Agent - My Entries](#agent---my-entries)
- [Agent - Dashboard Overview](#agent---dashboard-overview)
- [General - UI/UX](#general---uiux)

---

## Organization Admin - Internal DNC

### 🔴 TO DO (6 issues)

#### 1. Search functionality not working for phone number and agent name
- **Status:** To Do
- **Module:** Filters & Search
- **Issue:** Search functionality is not working for phone number and agent name
- **Expected:** Search should return correct results when searching by phone number or agent name

#### 2. Phone Number field validation issues in Bulk Upload
- **Status:** To Do
- **Module:** Bulk Upload
- **Issue:** Phone Number field accepts characters, special characters, and more than 10 digits during bulk upload
- **Expected:** Phone Number field should not accept characters, special characters and more than 10 digit phone number

#### 3. Invalid validation message for missing mandatory fields
- **Status:** To Do
- **Module:** Bulk Upload
- **Issue:** Validation message displays "Request failed with status code 400" instead of "Invalid file format" when First Name & Last Name are missing
- **Expected:** Validation message "Invalid file format" should be displayed when mandatory fields are missing

#### 4. Standard Validations missing on Add DNC Entries form
- **Status:** To Do
- **Module:** Add Entry
- **Issue:** Standard Validations missing on the Add DNC Entries form
- **Expected:** All standard validations (mandatory fields, format checks, and error messages) should be required

#### 5. Incorrect Search placeholder
- **Status:** To Do
- **Module:** Filters & Search
- **Issue:** Search placeholder shows "Search Agent"
- **Expected:** Search placeholder should display "Search Consumer"

#### 6. Close (X) button not working for Entry 2
- **Status:** To Do
- **Module:** Add Entry - Add Another Entry
- **Issue:** Close (X) button not working for Entry 2
- **Expected:** Clicking the Close (X) button should close Entry 2

### 🔴 RE-OPEN (2 issues)

#### 7. First name field validation issues
- **Status:** Re-open
- **Module:** Add Entry
- **Issue:** First name field accepting numbers and special characters without validations
- **Expected:** First name field should accept alphabets only with validation message "Enter valid consumer name."

#### 8. Last name field validation issues
- **Status:** Re-open
- **Module:** Add Entry
- **Issue:** Last name field accepting numbers and special characters without validations
- **Expected:** Last name field should accept alphabets only with validation message "Enter valid consumer Last name."

### 🟡 UNDER QA (1 issue)

#### 9. Status dropdown showing "Removed" instead of "Deactivate"
- **Status:** Under QA
- **Module:** Actions - Edit Entry
- **Issue:** Status dropdown giving option "removed" instead of "Deactivate"
- **Expected:** Status dropdown should display: 1) Activate 2) Deactivate

---

## Organization Admin - Agent Management

### 🔴 TO DO (1 issue)

#### 10. Date filters not working
- **Status:** To Do
- **Module:** Filter and Search
- **Issue:** Start Date and End Date filters are not working
- **Expected:** Start Date and End Date filters should correctly filter agent records based on selected date range

### 🔴 RE-OPEN (2 issues)

#### 11. Bulk Import accepts invalid name formats
- **Status:** To Do
- **Module:** Bulk Import
- **Issue:** Bulk Import allows name field to be imported with numbers and special characters
- **Expected:** Name field should accept only valid alphabetic characters with proper validation message

#### 12. Missing confirmation popup for Activate/Deactivate
- **Status:** Re-open
- **Module:** Agent Details Page
- **Issue:** No confirmation popup appears when admin clicks Activate or Deactivate button
- **Expected:** A confirmation popup should appear before performing the action

#### 13. Summary cards show incorrect count
- **Status:** Re-open
- **Module:** Agent Management
- **Issue:** Active and Inactive agent Summary cards count displayed only for current page, not full list
- **Expected:** Summary cards should show overall total count from all agent records

---

## Organization Admin - Activity Log

### 🔴 TO DO (1 issue)

#### 14. Peak Hour Heatmap readability issues
- **Status:** To Do
- **Module:** Activity Log
- **Issue:** Peak Hour Heatmap value labels are not readable due to overlapping and poor contrast
- **Expected:** Heatmap value labels should be clearly readable with no overlapping and sufficient color contrast

---

## Organization Admin - Compliance

### 🔴 TO DO (1 issue)

#### 15. Version displays unnecessary "v" prefix
- **Status:** To Do
- **Module:** Compliance
- **Issue:** Version displays a leading "v" before the version number
- **Expected:** Only numeric version value (e.g 1.0) should appear

### 🟢 IN PROGRESS (3 issues)

#### 16. Agent Acceptance Logs filters missing
- **Status:** In Progress
- **Module:** Agent Acceptance Logs
- **Issue:** Logs filters are missing in agent acceptance logs
- **Expected:** Agent acceptance logs should have filters by compliance type, version & date range

#### 17. Dummy data in Agent Acceptance Logs
- **Status:** In Progress
- **Module:** Agent Acceptance Logs
- **Issue:** Agent acceptance logs are showing dummy data instead of actual acceptance data
- **Expected:** Agent acceptance logs should display real time acceptance data

#### 18. Version History not showing new versions
- **Status:** In Progress
- **Module:** Version History
- **Issue:** Newly added Compliance version not displayed in version history
- **Expected:** New compliance version should immediately be visible in version history

#### 19. Unable to view older version data
- **Status:** In Progress
- **Module:** Version History
- **Issue:** Clicking view version 2.0 opens details of version 2.1
- **Expected:** Admin should be able to view correct older versions

### 🔴 RE-OPEN (4 issues)

#### 20. Form validation auto-focus missing
- **Status:** Re-open
- **Module:** Add Compliance
- **Issue:** Form validation errors do not auto-focus on the specific input field
- **Expected:** Form validation errors should auto-focus on the specific input field with error

#### 21. Compliance Title accepts invalid characters
- **Status:** Re-open
- **Module:** Add Compliance
- **Issue:** Compliance Title field accepting numbers and special characters
- **Expected:** Only alphabets should be accepted with validation message "Enter Valid Compliance Title"

#### 22. Incorrect validation message for Compliance Title
- **Status:** Re-open
- **Module:** Add Compliance
- **Issue:** Validation message repeats compliance type message, shows for both fields when title is missing
- **Expected:** Validation message should be "Enter Compliance Title" and only show for title field

#### 23. Acceptance Rate shows static dummy data
- **Status:** Re-open
- **Module:** Compliance
- **Issue:** Acceptance Rate summary card shows dummy and static percentage
- **Expected:** Should display percentage based on actual compliance data calculation

---

## Organization Admin - Settings

### 🟠 ON HOLD (5 issues)

#### 24. SMS notifications not working
- **Status:** On Hold
- **Module:** Notification Setting
- **Issue:** When SMS notification toggle is on, admin not getting SMS notifications
- **Expected:** Admin should receive SMS notifications for activity, compliances & errors

#### 25. Email notifications not working
- **Status:** On Hold
- **Module:** Notification Setting
- **Issue:** When Email notification toggle is on, admin not getting email notifications
- **Expected:** Admin should receive Email notifications for activity, compliances & errors

#### 26. Required Admin Approval not working
- **Status:** On Hold
- **Module:** DNC Configuration
- **Issue:** New entries getting active automatically without admin approval
- **Expected:** New entries should not get active automatically before admin approval

#### 27. Auto Compliance Check not working
- **Status:** On Hold
- **Module:** DNC Configuration
- **Issue:** No automatic compliance check happening on new DNC entry
- **Expected:** Automatic compliance check should validate phone number for compliance rules

#### 28. National DNC check not working
- **Status:** On Hold
- **Module:** DNC Configuration
- **Issue:** National DNC check not happening even when toggle is on
- **Expected:** Should check number in national DNC when adding new entry

#### 29. DNC Registry Settings not persisting
- **Status:** On Hold
- **Module:** DNC Configuration
- **Issue:** Settings change appears on UI but reverts after page refresh
- **Expected:** Settings must be saved and remain same after refresh

---

## Agent - Number Verification

### 🔴 TO DO (1 issue)

#### 30. Verify Number button validation missing
- **Status:** Re-open
- **Module:** Number Verification
- **Issue:** Verify Number button remains enabled without input, validation message missing
- **Expected:** Button should remain disabled until valid phone number entered with proper validation

### 🟢 IN PROGRESS (2 issues)

#### 31. NDNC status shows without National Registry check
- **Status:** In Progress
- **Module:** Verification Result Section
- **Issue:** Result still shows "Not in NDNC" even though National Registry check is removed
- **Expected:** Should not display any reference to NDNC since feature is removed

#### 32. Phone number not checked against National DNC
- **Status:** In Progress
- **Module:** Number Verification
- **Issue:** System always returns static status "Not in NDNC" without checking National DNC
- **Expected:** Should check against National DNC registries and return correct status

### 🔴 RE-OPEN (5 issues)

#### 33. Exported CSV not properly formatted
- **Status:** Re-open
- **Module:** Verification Results
- **Issue:** Exported Result CSV not properly formatted (No Borders)
- **Expected:** Exported CSV should be readable and well-formatted

#### 34. Phone number length validation missing in Bulk Verify
- **Status:** Re-open
- **Module:** Bulk Verify
- **Issue:** File with phone numbers >10 digits parsing successfully without validation
- **Expected:** Should not parse and show validation "Invalid Phone Numbers Length. Maximum 10 Digit Is Allowed"

#### 35. Duplicate detection not working in Bulk Verify
- **Status:** Re-open
- **Module:** Bulk Verify
- **Issue:** Same number in all rows parsing successfully, no duplication detected
- **Expected:** Should detect duplicates and show "Duplicate entries were skipped"

#### 36. Characters accepted as phone numbers in Bulk Verify
- **Status:** Re-open
- **Module:** Bulk Verify
- **Issue:** System accepting characters as phone numbers, parsing successfully
- **Expected:** Should not accept characters, show "No valid phone numbers found in uploaded file"

#### 37. Downloaded Excel file invalid format
- **Status:** Re-open
- **Module:** Verification Results
- **Issue:** Result downloaded excel file not opening, appears in invalid format
- **Expected:** Should download in valid excel format and open normally

---

## Agent - Add to IDNC

### 🔴 RE-OPEN (5 issues)

#### 38. File limit validation missing
- **Status:** Re-open
- **Module:** Bulk Upload
- **Issue:** File accepting >5000 rows without validation message
- **Expected:** Should not proceed with validation "Upload limit exceeded. Maximum 5000 records allowed per file"

#### 39. Extra column validation missing
- **Status:** Re-open
- **Module:** Bulk Upload
- **Issue:** System parsing numbers successfully even with extra columns
- **Expected:** Should detect invalid columns and show proper validation message

#### 40. Duplicate phone numbers validation missing
- **Status:** Re-open
- **Module:** Bulk Upload
- **Issue:** System skips duplicates without validation message
- **Expected:** Should show "Duplicate number found in uploaded file"

#### 41. Missing header validation incorrect
- **Status:** Re-open
- **Module:** Bulk Upload
- **Issue:** Shows "Parsed 0 Entries from CSV" instead of proper header validation
- **Expected:** Should show "Invalid file format or missing required headers"

---

## Agent - My Entries

### 🔴 TO DO (2 issues)

#### 42. Date Added shows incorrect date
- **Status:** To Do
- **Module:** All Entries List
- **Issue:** Date Added field shows "Yesterday" even when entry added today
- **Expected:** Should display today's date when entry created today

#### 43. Delete button should be "Remove"
- **Status:** To Do
- **Module:** Action Buttons
- **Issue:** Action button named "Delete" instead of "Remove", agent gets logged out when clicking
- **Expected:** Button should be named "Remove" and consumer should display in remove status

### 🔴 RE-OPEN (1 issue)

#### 44. Edit Consumer Entry validation missing
- **Status:** Re-open
- **Module:** Action Buttons
- **Issue:** Edit Consumer Entry Form Fields does not have Basic and Standard Validations
- **Expected:** Should have Basic and Standard Validations

### 🟠 ON HOLD (1 issue)

#### 45. Deactivate Consumer not working
- **Status:** On Hold
- **Module:** Action Buttons
- **Issue:** Shows "Failed to update status" when clicking deactivate, deactivation does not complete
- **Expected:** Consumer should get deactivated successfully with success message

---

## Agent - Dashboard Overview

### 🔴 TO DO (3 issues)

#### 46. Filters & Search functionality missing
- **Status:** To Do
- **Module:** Dashboard Overview
- **Issue:** Filters & Search functionality missing in dashboard overview
- **Expected:** Filters & Search should be visible and working

#### 47. Recent Activities Section missing
- **Status:** To Do
- **Module:** Dashboard Overview
- **Issue:** Recent Activities Section missing on dashboard overview
- **Expected:** Recent Activities Section should display on Agent Dashboard

#### 48. Dashboard Summary Cards missing
- **Status:** To Do
- **Module:** Dashboard Overview
- **Issue:** Dashboard Summary Cards missing (Total Entries, Numbers Verified, DNC numbers, etc.)
- **Expected:** All dashboard summary cards should be visible

### 🔴 RE-OPEN (1 issue)

#### 49. Bulk Upload action card missing
- **Status:** Re-open
- **Module:** Quick Actions
- **Issue:** Bulk Upload action card missing in Quick Actions
- **Expected:** Should include Bulk Upload card that navigates to Bulk Upload page

---

## General - UI/UX

### 🔴 RE-OPEN (2 issues)

#### 50. Agent UI breaks on mobile screens
- **Status:** Re-open
- **Module:** Agent - Login & Access
- **Issue:** UI breaks on multiple mobile screen sizes for complete Agent page
- **Expected:** UI must remain stable, properly aligned and fully responsive on different mobile screen sizes

#### 51. Organization Admin UI breaks on mobile screens
- **Status:** Re-open
- **Module:** Organization Admin
- **Issue:** UI breaks on multiple mobile screen sizes for complete Organization Admin page
- **Expected:** UI must remain stable, properly aligned and fully responsive on different mobile screen sizes

---

## Summary Statistics

| Status | Count |
|--------|-------|
| 🔴 To Do | 16 |
| 🟢 In Progress | 5 |
| 🔴 Re-open | 24 |
| 🟠 On Hold | 6 |
| 🟡 Under QA | 1 |
| **Total** | **52** |

### By Module

| Module | Count |
|--------|-------|
| Organization Admin - Internal DNC | 9 |
| Organization Admin - Agent Management | 4 |
| Organization Admin - Activity Log | 1 |
| Organization Admin - Compliance | 8 |
| Organization Admin - Settings | 6 |
| Agent - Number Verification | 8 |
| Agent - Add to IDNC | 4 |
| Agent - My Entries | 4 |
| Agent - Dashboard Overview | 4 |
| General - UI/UX | 2 |

---

## Priority Recommendations

### 🔥 Critical (High Priority)
1. Search functionality not working (Internal DNC)
2. Phone number validation issues (Multiple modules)
3. National DNC check not working
4. Agent gets logged out when removing consumer
5. UI breaks on mobile screens

### ⚠️ Important (Medium Priority)
1. Missing validations on forms
2. Bulk upload validation issues
3. Dashboard components missing
4. Settings toggles not working
5. Incorrect validation messages

### 📋 Normal (Low Priority)
1. UI/UX improvements
2. Placeholder text corrections
3. Version display formatting
4. Export formatting issues

---

**Note:** This tracker should be updated regularly as issues are resolved or new issues are discovered.
