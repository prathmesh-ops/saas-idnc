# DNC System - Issues Report

## Organization Admin - Internal DNC

### 1. Search functionality not working for phone number and agent name
**Module**: Org Admin - Internal DNC  
**Issue**: Search functionality is not working for phone number and agent name  
**Expected Result**: Search should return correct results when searching by phone number or agent name  
**Status**: To Do

### 2. Bulk Upload - Phone Number field accepts invalid characters
**Module**: Org Admin - Internal DNC  
**Issue**: Phone Number field accepts characters, special characters, and more than 10 digits during bulk upload  
**Expected Result**: Phone Number field should not accept characters, special characters and more than 10 digit phone number  
**Status**: To Do

### 3. Bulk Upload - Incorrect validation message for missing fields
**Module**: Org Admin - Internal DNC  
**Issue**: Validation message displays "Request failed with status code 400" instead of "Invalid file format" when First Name & Last Name are missing in the uploaded file  
**Expected Result**: Validation message "Invalid file format" should be displayed when mandatory fields are missing  
**Status**: To Do

### 4. Add Entry - Standard Validations missing
**Module**: Org Admin - Internal DNC  
**Issue**: Standard Validations missing on the Add DNC Entries form  
**Expected Result**: All standard validations (mandatory fields, format checks, and error messages) should be Required  
**Status**: To Do

### 5. Filters & Search - Incorrect placeholder text
**Module**: Org Admin - Internal DNC  
**Issue**: Search placeholder shows "Search Agent"  
**Expected Result**: Search placeholder should display "Search Consumer"  
**Status**: To Do

### 6. Add Entry - Close button not working for Entry 2
**Module**: Org Admin - Internal DNC  
**Issue**: Close (X) button not working for Entry 2  
**Expected Result**: Clicking the Close (X) button should close Entry 2  
**Status**: To Do

### 7. First name field accepting invalid characters
**Module**: Org Admin - Internal DNC Registry Management  
**Issue**: First name field accepting numbers and special characters and does not have validations  
**Expected Result**: First name field should accept alphabets only and if numbers or special characters entered this validation error message should appear "Enter valid consumer name."  
**Status**: Re-open

### 8. Last name field accepting invalid characters
**Module**: Org Admin - Internal DNC Registry Management  
**Issue**: Last name field accepting numbers and special characters and does not have validations  
**Expected Result**: Last name field should accept alphabates only and if numbers or special characters entered this validation error message should appear "Enter valid consumer Last name."  
**Status**: Re-open

### 9. Edit Entry - Status dropdown showing incorrect option
**Module**: Org Admin - Internal DNC Registry Management  
**Issue**: Status dropdown giving option "Removed" instead of "Deactivate"  
**Expected Result**: Status dropdown should display these option: 1) Activate 2) Deactivate  
**Status**: Under QA

## Organization Admin - Agent Management

### 10. Filter and Search - Date filters not working
**Module**: Org Admin - Agent Management  
**Issue**: Start Date and End Date filters are not working  
**Expected Result**: Start Date and End Date filters should correctly filter agent records based on the selected date range  
**Status**: To Do

### 11. Bulk Import - Name field validation missing
**Module**: Org Admin - Agent Management  
**Issue**: Bulk Import allows name field to be imported with numbers and special characters  
**Expected Result**: Name field should accept only valid alphabetic characters and reject numbers or special characters during bulk import and proper validation message should appeared  
**Status**: To Do

### 12. Agent Details - Missing confirmation popup
**Module**: Org Admin - Agent Management  
**Issue**: When the admin clicks the Activate or Deactivate button for an agent, no confirmation popup appears  
**Expected Result**: A confirmation popup should appear before performing the action  
**Status**: Re-open

### 13. Summary Cards - Incorrect count display
**Module**: Org Admin - Agent Management  
**Issue**: Active and Inactive agent Summary cards count displayed only for current page, not full list  
**Expected Result**: Active and inactive summary cards count should show overall total count from all agent records, not only current page  
**Status**: Re-open

## Organization Admin - Activity Logs

### 14. Peak Hour Heatmap - Value labels not readable
**Module**: Org Admin - Activity Logs  
**Issue**: Peak Hour Heatmap value labels are not readable due to overlapping and poor contrast  
**Expected Result**: Heatmap value labels should be clearly readable with no overlapping and sufficient color contrast  
**Status**: To Do

## Organization Admin - Compliance

### 15. Version Display - Unnecessary leading "v"
**Module**: Org Admin - Compliance  
**Issue**: Version displays a leading "v" before the version number, which is not required  
**Expected Result**: The version number should be displayed without a leading "v". Only the numeric version value (e.g 1.0) should appear in the Compliance section  
**Status**: To Do

### 16. Agent Acceptance Logs - Missing filters
**Module**: Org Admin - Compliance  
**Issue**: Logs filters are missing in agent acceptance logs  
**Expected Result**: Agent acceptance logs should have filters by compliance type, version & date range  
**Status**: In Progress

### 17. Agent Acceptance Logs - Showing dummy data
**Module**: Org Admin - Compliance  
**Issue**: Agent acceptance logs are showing dummy data instead of actual acceptance data  
**Expected Result**: Agent acceptance logs should display real time acceptance data & not a dummy data  
**Status**: In Progress

### 18. Add Compliance - Auto-focus missing
**Module**: Org Admin - Compliance  
**Issue**: Form validation errors do not auto-focus on the specific input field  
**Expected Result**: Form validation errors should auto-focus on the specific input field that has the error  
**Status**: Re-open

### 19. Version History - New version not displayed
**Module**: Org Admin - Compliance  
**Issue**: Newly added Compliance version not displayed in version history  
**Expected Result**: When admin add new compliance version then it should immediately visible in version history  
**Status**: In Progress

### 20. Version History - Unable to view older version data
**Module**: Org Admin - Compliance  
**Issue**: Unable to view older version data (Clicking view version 2.0 opens details of version 2.1)  
**Expected Result**: Admin should able to view older versions. When admin click view version 2.0 then it should open data of version 2.0 and not of version 2.1  
**Status**: In Progress

### 21. Add Compliance - Title field validation
**Module**: Org Admin - Compliance  
**Issue**: Compliance Title field accepting numbers and special characters as Compliance Title successfully  
**Expected Result**: Compliance Title should not accept numbers and special characters as Compliance Title and if entered than should this validation message appear "Enter Valid Compliance Title". Only alphabates should accepted  
**Status**: Re-open

### 22. Add Compliance - Incorrect validation message
**Module**: Org Admin - Compliance  
**Issue**: Validation message for Compliance Title "Select compliance type" which is incorrect. It repeats validation message of Compliance Type & when Compliance title is missing validation message come for both compliance type and compliance title fields  
**Expected Result**: Validation message for compliance Title should be "Enter Compliance Title" & when Compliance Title is missing validation message should only come for Compliance Title field not for compliance type field  
**Status**: Re-open

### 23. Acceptance Rate - Showing dummy data
**Module**: Org Admin - Compliance  
**Issue**: Acceptance Rate summary card is shows dummy and static percentage  
**Expected Result**: Acceptance Rate summary card should display percentage based on calculation from actual Compliance data  
**Status**: Re-open

## Organization Admin - Settings

### 24. Notification Setting - SMS not working
**Module**: Org Admin - Settings  
**Issue**: When SMS notification toggle is on, still admin not getting SMS notifications for activity, compliances & errors  
**Expected Result**: When SMS notifications toggle is on, Admin should get SMS notifications for activity, compliances & errors  
**Status**: On Hold

### 25. Notification Setting - Email not working
**Module**: Org Admin - Settings  
**Issue**: When Email notification toggle is on, still admin not getting email notifications for activity, compliances & errors  
**Expected Result**: When Email notifications toggle is on, Admin should get Email notifications for activity, compliances & errors  
**Status**: On Hold

### 26. DNC Configuration - Admin Approval not working
**Module**: Org Admin - Settings  
**Issue**: When Required Admin Approval toggle is on, then also new entries getting active automatically without admin approval  
**Expected Result**: When Required Admin Approval toggle is on, new entries should not get active automatically before admin approve it  
**Status**: On Hold

### 27. DNC Configuration - Auto Compliance Check not working
**Module**: Org Admin - Settings  
**Issue**: When Auto Compliance Check toggle is on, no automatic compliance check is happening on new DNC entry  
**Expected Result**: When Auto Compliance Check toggle is on, automatic compliance check (validate phone number for compliance rules) should happen automatically while adding new DNC Entry  
**Status**: On Hold

### 28. DNC Configuration - National DNC check not working
**Module**: Org Admin - Settings  
**Issue**: National DNC check not happening even Enable National DNC Check toggle is on  
**Expected Result**: When Enable National DNC Check toggle is on national DNC check (Should check number in national DNC) should happen while adding new entry in DNC  
**Status**: On Hold

### 29. DNC Configuration - Settings not persisting
**Module**: Org Admin - Settings  
**Issue**: When admin select or unselect DNC Registry Settings the change appears on UI but go back to same state after page refresh  
**Expected Result**: When admin select or unselect DNC Registry Setting must be saved and should remain same state after refresh  
**Status**: On Hold

## Agent - Number Verification

### 30. Verification Result - NDNC reference still showing
**Module**: Agent - Number Verification  
**Issue**: Verify Number result still shows "Not in NDNC" even though National Registry check is removed  
**Expected Result**: Since national registry check feature is removed, result should not display any reference to NDNC  
**Status**: In Progress

### 31. Verification Results - CSV export formatting
**Module**: Agent - Verify Numbers  
**Issue**: Exported Result CSV not properly formatted (No Borders)  
**Expected Result**: Exported Result CSV should be in readable and well-formatted  
**Status**: Re-open

### 32. Bulk Verify - Phone number length validation
**Module**: Agent - Verify Numbers  
**Issue**: When bulk upload file contain phone number size more than 10 numbers, it is still parsing Successfully and No validation message is appeared  
**Expected Result**: When bulk upload file contain phone number size more than 10 numbers, it should not parse that numbers from bulk verify file and validation message should appeared "Invalid Phone Numbers Length. Maximum 10 Digit Is Allowed"  
**Status**: Re-open

### 33. Bulk Verify - Duplicate detection not working
**Module**: Agent - Verify Numbers  
**Issue**: When Bulk Upload file contain same number in all rows, it is parsing all rows successfully and no duplication detected. No validation message is displayed  
**Expected Result**: When Bulk upload file contain Same numbers in all rows, system should detect that and only 1 unique number should pass. This validation message displayed "Duplicate entries were skipped"  
**Status**: Re-open

### 34. Bulk Verify - Accepting characters as phone numbers
**Module**: Agent - Verify Numbers  
**Issue**: System accepting Characters as phone number during bulk verify, these invalid values parsing successfully and do validation error message is appeared  
**Expected Result**: System should not accept characters in phone numbers field and should not parse that file, Proper validation message ("No valid phone numbers found in uploaded file") should appeared  
**Status**: Re-open

### 35. Verification Results - Excel file format issue
**Module**: Agent - Number Verification  
**Issue**: Result downloaded excel file is not opening and file appears in invalid format  
**Expected Result**: Result should download in valid excel format and open normally without errors  
**Status**: Re-open

### 36. Number Verification - Not checking National DNC
**Module**: Agent - Number Verification  
**Issue**: The phone number not checked against the National DNC registries. System always return same static status ("Not in NDNC") without checking National DNC registries  
**Expected Result**: The phone number should check against the National DNC registries and return the correct status based on National registries response  
**Status**: In Progress

### 37. Verify Number - Button validation missing
**Module**: Agent - Number Verification  
**Issue**: Verify Number button remains enabled without input. Validation message missing when clicked with empty number  
**Expected Result**: The Verify Number button should remain disabled until a valid phone number is entered and if clicked proper validation message should appeared  
**Status**: Re-open

## Agent - Add to IDNC

### 38. Bulk Upload - Row limit validation missing
**Module**: Agent - Add to IDNC  
**Issue**: File accepting and successfully parsing numbers more then limit (5000 rows) and no validation message is displayed  
**Expected Result**: Parsing should not proceed when CSV file contain contact more then limit (5000) and clear validation message should displayed "Upload limit exceeded. Maximum 5000 records allowed per file"  
**Status**: Re-open

### 39. Bulk Upload - Extra column validation missing
**Module**: Agent - Add to IDNC  
**Issue**: Even adding extra column in CSV file, system still parsing numbers successfully and no validation message appeared  
**Expected Result**: If CSV file has invalid columns & system should detect that and upload should not complete when file structure is incorrect. Proper validation message should appeared  
**Status**: Re-open

### 40. Bulk Upload - Duplicate detection not working
**Module**: Agent - Add to IDNC  
**Issue**: When the CSV file contain duplicate phone numbers and agent tried to upload that CSV file, system does not display any validation message, it will skipped duplicate numbers and non duplicate numbers parse successfully  
**Expected Result**: System should detect duplicate numbers inside file and show this validation message "Duplicate number found in uploaded file"  
**Status**: Re-open

### 41. Bulk Upload - Header validation error message
**Module**: Agent - Add to IDNC  
**Issue**: When CSV file header is missing, then validation message display "Parsed 0 Entries from CSV" instead of proper header validation error message  
**Expected Result**: System should Not parse the file if CSV file is missing header and "Invalid file format or missing required headers" this validation message should appeared  
**Status**: Re-open

## Agent - Dashboard Overview

### 42. Dashboard Overview - Filters & Search missing
**Module**: Agent - Dashboard Overview  
**Issue**: Filters & Search functionality missing in dashboard overview  
**Expected Result**: Filters & Search Functionality should be visible and working in dashboard overview page  
**Status**: To Do

### 43. Quick Actions - Bulk Upload card missing
**Module**: Agent - Dashboard Overview  
**Issue**: Bulk Upload action card is missing in Quick Actions  
**Expected Result**: Quick Actions section should include Bulk Upload card, allowing users upload multiple records in internal DNC registry and it should navigate to Bulk Upload page  
**Status**: Re-open

### 44. Recent Activities Section missing
**Module**: Agent - Dashboard Overview  
**Issue**: Recent Activities Section missing on dashboard overview  
**Expected Result**: Recent Activities Section Should display on Agent Dashboard Overview  
**Status**: To Do

### 45. Dashboard Summary Cards missing
**Module**: Agent - Dashboard Overview  
**Issue**: Dashboard Summary Cards missing on agent dashboard overview  
**Expected Result**: Total Entries added, Number Verified, Do Not Call numbers, Recent Verifications & Total Active IDNC Entries this dashboard summary cards missing on agent dashboard overview  
**Status**: To Do

## Agent - My Entries

### 46. All Entries List - Date field showing incorrect date
**Module**: Agent - Verify Numbers  
**Issue**: The Date Added field in the All Entries list shows "Yesterday" even when the entry is added today  
**Expected Result**: When a new entry is created today, the Date Added field must display today's date  
**Status**: To Do

### 47. Edit Consumer Entry - Validations missing
**Module**: Agent - My Entries  
**Issue**: Edit Consumer Entry Form Fields does not has Basic and Std Validations  
**Expected Result**: Edit Consumer Entry Form Fields should has Basic and Std Validations  
**Status**: Re-open

### 48. Action Buttons - Incorrect button name and functionality
**Module**: Agent - My Entries  
**Issue**: Action button is named as "Delete" instead of "Remove" and Agent not able to Remove consumer, Agent gets logged out when clicking "Remove Consumer" and consumer is not removed  
**Expected Result**: Remove action button should named as "Remove" instead of "Delete" and when agent click remove button that consumer should displayed in remove status  
**Status**: To Do

### 49. Deactivate Consumer - Not working
**Module**: Agent - My Entries  
**Issue**: Agent not able to deactivate consumer, When he click deactivate consumer action button this validation message is appearing "Failed to update status" and Deactivation does not complete  
**Expected Result**: When Agent click deactivate consumer that consumer should get deactivated successfully and deactivation success message should displayed  
**Status**: On Hold

## UI Responsiveness

### 50. Agent UI - Mobile responsiveness issues
**Module**: Agent - Login & Access  
**Issue**: UI breaks on multiple mobile screen sizes for complete Agent page  
**Expected Result**: UI must remain stable, properly aligned and fully responsive on different mobile screen sizes  
**Status**: Re-open

### 51. Organization Admin UI - Mobile responsiveness issues
**Module**: Organization Admin  
**Issue**: UI breaks on multiple mobile screen sizes for complete Organization Admin page  
**Expected Result**: UI must remain stable, properly aligned and fully responsive on different mobile screen sizes  
**Status**: Re-open

---

## Summary Statistics

- **Total Issues**: 51
- **Status Distribution**:
  - To Do: 12
  - In Progress: 6
  - Re-open: 21
  - On Hold: 8
  - Under QA: 1

- **Module Distribution**:
  - Organization Admin - Internal DNC: 9
  - Organization Admin - Agent Management: 4
  - Organization Admin - Compliance: 9
  - Organization Admin - Settings: 6
  - Agent - Number Verification: 8
  - Agent - Add to IDNC: 4
  - Agent - Dashboard Overview: 4
  - Agent - My Entries: 4
  - Organization Admin - Activity Logs: 1
  - UI Responsiveness: 2

---

*Last Updated: December 17, 2025*
